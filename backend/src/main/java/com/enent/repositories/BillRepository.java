package com.enent.repositories;

import com.enent.models.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Integer> {
    Optional<Bill> findByBillId(String billId);

    List<Bill> findByConsumerNo(String consumerNo);

    List<Bill> findByConsumerNoAndStatus(String consumerNo, String status);
}
