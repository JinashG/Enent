package com.enent.controllers;

import com.enent.models.User;
import com.enent.models.dto.LoginRequest;
import com.enent.repositories.UserRepository;
import com.enent.utils.JsonResponse;
import com.enent.utils.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<JsonResponse<List<User>>> getAllUsers() {
        return ResponseEntity.ok(JsonResponse.success(userRepository.findAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JsonResponse<User>> getUserById(@PathVariable int id) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setPasswordHash(null);
            return ResponseEntity.ok(JsonResponse.success(user));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(JsonResponse.error("User not found"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<JsonResponse<User>> login(@RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByUserLoginId(request.getLoginId());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (PasswordUtil.checkPassword(request.getPassword(), user.getPasswordHash())) {
                user.setPasswordHash(null);
                return ResponseEntity.ok(JsonResponse.success("Login successful", user));
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(JsonResponse.error("Invalid credentials"));
    }

    @PostMapping("/register")
    public ResponseEntity<JsonResponse<User>> register(@RequestBody User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(JsonResponse.error("Email already exists"));
        }
        if (userRepository.findByUserLoginId(user.getUserLoginId()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(JsonResponse.error("Login ID already exists"));
        }

        user.setPasswordHash(PasswordUtil.hashPassword(user.getPasswordHash()));
        user.setAccountStatus("Active");
        user.setIsFirstLogin(true);

        User savedUser = userRepository.save(user);
        savedUser.setPasswordHash(null);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(JsonResponse.success("User registered successfully", savedUser));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JsonResponse<User>> updateUser(@PathVariable int id, @RequestBody User userDetails) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setFullName(userDetails.getFullName());
            user.setEmail(userDetails.getEmail());
            user.setMobile(userDetails.getMobile());
            user.setAddress(userDetails.getAddress());
            // additional fields can be added
            User updatedUser = userRepository.save(user);
            updatedUser.setPasswordHash(null);
            return ResponseEntity.ok(JsonResponse.success("User updated successfully", updatedUser));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("User not found"));
    }

    @PutMapping("/{id}/suspend")
    public ResponseEntity<JsonResponse<Void>> suspendUser(@PathVariable int id) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setAccountStatus("Suspended");
            userRepository.save(user);
            return ResponseEntity.ok(JsonResponse.success("User suspended successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("User not found"));
    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<JsonResponse<Void>> activateUser(@PathVariable int id) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setAccountStatus("Active");
            userRepository.save(user);
            return ResponseEntity.ok(JsonResponse.success("User activated successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("User not found"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<JsonResponse<Void>> deleteUser(@PathVariable int id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok(JsonResponse.success("User deleted successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("User not found"));
    }
}
