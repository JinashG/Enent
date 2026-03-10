package com.enent.repositories;

import com.enent.models.Consumer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConsumerRepository extends JpaRepository<Consumer, Integer> {
    Optional<Consumer> findByConsumerNo(String consumerNo);

    Optional<Consumer> findByMeterNumber(String meterNumber);
}
