package com.enent.repositories;

import com.enent.models.UserConsumerLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserConsumerLinkRepository extends JpaRepository<UserConsumerLink, Integer> {
    List<UserConsumerLink> findByUserIdAndIsActiveTrue(int userId);
    Optional<UserConsumerLink> findByConsumerIdAndIsActiveTrue(int consumerId);
}
