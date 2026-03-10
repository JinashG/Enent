package com.enent.controllers;

import com.enent.models.Complaint;
import com.enent.models.dto.ComplaintStatusUpdateRequest;
import com.enent.repositories.ComplaintRepository;
import com.enent.utils.JsonResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    @Autowired
    private ComplaintRepository complaintRepository;

    @GetMapping
    public ResponseEntity<JsonResponse<List<Complaint>>> getAllComplaints() {
        return ResponseEntity.ok(JsonResponse.success(complaintRepository.findAll()));
    }

    @GetMapping("/consumer/{consumerNo}")
    public ResponseEntity<JsonResponse<List<Complaint>>> getComplaintsByConsumerNo(@PathVariable String consumerNo) {
        return ResponseEntity.ok(JsonResponse.success(complaintRepository.findByConsumerNo(consumerNo)));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<JsonResponse<List<Complaint>>> getComplaintsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(JsonResponse.success(complaintRepository.findByStatus(status)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JsonResponse<Complaint>> getComplaintById(@PathVariable int id) {
        return complaintRepository.findById(id)
                .map(c -> ResponseEntity.ok(JsonResponse.success(c)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Complaint not found")));
    }

    @PostMapping
    public ResponseEntity<JsonResponse<Complaint>> createComplaint(@RequestBody Complaint complaint) {
        complaint.setStatus("Pending");
        Complaint saved = complaintRepository.save(complaint);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(JsonResponse.success("Complaint created successfully", saved));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<JsonResponse<Complaint>> updateStatus(@PathVariable int id,
            @RequestBody ComplaintStatusUpdateRequest request) {
        Optional<Complaint> opt = complaintRepository.findById(id);
        if (opt.isPresent()) {
            Complaint c = opt.get();
            c.setStatus(request.getStatus());
            c.setResolutionRemarks(request.getNotes());
            c.setAssignedTo(request.getResolvedBy() != null ? String.valueOf(request.getResolvedBy()) : null);
            if ("Resolved".equalsIgnoreCase(request.getStatus()) || "Closed".equalsIgnoreCase(request.getStatus())) {
                c.setResolvedAt(new Timestamp(System.currentTimeMillis()));
            }
            return ResponseEntity.ok(JsonResponse.success("Complaint status updated", complaintRepository.save(c)));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Complaint not found"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<JsonResponse<Void>> deleteComplaint(@PathVariable int id) {
        if (complaintRepository.existsById(id)) {
            complaintRepository.deleteById(id);
            return ResponseEntity.ok(JsonResponse.success("Complaint deleted successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Complaint not found"));
    }
}
