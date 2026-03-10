package com.enent.controllers;

import com.enent.models.Consumer;
import com.enent.models.UserConsumerLink;
import com.enent.repositories.ConsumerRepository;
import com.enent.repositories.UserConsumerLinkRepository;
import com.enent.utils.JsonResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/consumers")
public class ConsumerController {

    @Autowired
    private ConsumerRepository consumerRepository;

    @Autowired
    private UserConsumerLinkRepository linkRepository;

    @GetMapping
    public ResponseEntity<JsonResponse<List<Consumer>>> getAllConsumers() {
        return ResponseEntity.ok(JsonResponse.success(consumerRepository.findAll()));
    }

    @GetMapping("/available")
    public ResponseEntity<JsonResponse<List<Consumer>>> getAvailableConsumers() {
        // Technically this might be complex if we only want consumers with no active
        // links
        // For simplicity we fetch all for now, in a real app would write a custom query
        List<Integer> linkedConsumerIds = linkRepository.findAll().stream()
                .filter(UserConsumerLink::isActive)
                .map(UserConsumerLink::getConsumerId)
                .collect(Collectors.toList());

        List<Consumer> availableConsumers = consumerRepository.findAll().stream()
                .filter(c -> !linkedConsumerIds.contains(c.getId()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(JsonResponse.success(availableConsumers));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<JsonResponse<List<Consumer>>> getConsumersByUserId(@PathVariable int userId) {
        List<Integer> consumerIds = linkRepository.findByUserIdAndIsActiveTrue(userId).stream()
                .map(UserConsumerLink::getConsumerId)
                .collect(Collectors.toList());

        List<Consumer> consumers = consumerRepository.findAllById(consumerIds);
        return ResponseEntity.ok(JsonResponse.success(consumers));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JsonResponse<Consumer>> getConsumerById(@PathVariable int id) {
        Optional<Consumer> consumerOpt = consumerRepository.findById(id);
        if (consumerOpt.isPresent()) {
            return ResponseEntity.ok(JsonResponse.success(consumerOpt.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Consumer not found"));
    }

    @GetMapping("/number/{consumerNo}")
    public ResponseEntity<JsonResponse<Consumer>> getConsumerByNo(@PathVariable String consumerNo) {
        Optional<Consumer> consumerOpt = consumerRepository.findByConsumerNo(consumerNo);
        if (consumerOpt.isPresent()) {
            return ResponseEntity.ok(JsonResponse.success(consumerOpt.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Consumer not found"));
    }

    @PostMapping
    public ResponseEntity<JsonResponse<Consumer>> createConsumer(@RequestBody Consumer consumer) {
        try {
            System.out.println("Trying to save consumer: " + consumer.getConsumerNo() + ", "
                    + consumer.getAddress());
            consumer.setStatus("Active");
            Consumer savedConsumer = consumerRepository.save(consumer);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(JsonResponse.success("Consumer created successfully", savedConsumer));
        } catch (Exception e) {
            System.out.println("Error saving consumer: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(JsonResponse.error("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/link/{userId}")
    public ResponseEntity<JsonResponse<Void>> linkConsumerToUser(@PathVariable int id, @PathVariable int userId) {
        Optional<UserConsumerLink> existingLink = linkRepository.findByConsumerIdAndIsActiveTrue(id);
        if (existingLink.isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(JsonResponse.error("Consumer already linked"));
        }
        UserConsumerLink link = new UserConsumerLink(userId, id);
        linkRepository.save(link);
        return ResponseEntity.ok(JsonResponse.success("Consumer linked successfully", null));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JsonResponse<Consumer>> updateConsumer(@PathVariable int id, @RequestBody Consumer details) {
        Optional<Consumer> consumerOpt = consumerRepository.findById(id);
        if (consumerOpt.isPresent()) {
            Consumer c = consumerOpt.get();
            c.setConsumerType(details.getConsumerType());
            c.setAddress(details.getAddress());
            c.setElectricalSection(details.getElectricalSection());
            c.setMeterNumber(details.getMeterNumber());
            c.setSanctionedLoad(details.getSanctionedLoad());
            c.setStatus(details.getStatus());
            return ResponseEntity.ok(JsonResponse.success("Consumer updated", consumerRepository.save(c)));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Consumer not found"));
    }

    @DeleteMapping("/{id}/unlink")
    public ResponseEntity<JsonResponse<Void>> unlinkConsumer(@PathVariable int id) {
        Optional<UserConsumerLink> existingLink = linkRepository.findByConsumerIdAndIsActiveTrue(id);
        if (existingLink.isPresent()) {
            UserConsumerLink link = existingLink.get();
            link.setActive(false);
            linkRepository.save(link);
            return ResponseEntity.ok(JsonResponse.success("Consumer unlinked successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Consumer not linked"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<JsonResponse<Void>> deleteConsumer(@PathVariable int id) {
        if (consumerRepository.existsById(id)) {
            consumerRepository.deleteById(id);
            return ResponseEntity.ok(JsonResponse.success("Consumer deleted successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Consumer not found"));
    }
}
