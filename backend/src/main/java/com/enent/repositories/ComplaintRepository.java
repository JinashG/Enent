package com.enent.repositories;

import com.enent.models.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Integer> {
    Optional<Complaint> findByComplaintId(String complaintId);

    List<Complaint> findByConsumerNo(String consumerNo);

    List<Complaint> findByStatus(String status);
}
