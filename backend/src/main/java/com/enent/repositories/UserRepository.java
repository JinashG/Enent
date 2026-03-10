package com.enent.repositories;

import com.enent.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByUserLoginId(String userLoginId);
    Optional<User> findByEmail(String email);
    Optional<User> findByCustomerId(String customerId);
}
