package com.enent.controllers;

import com.enent.models.Bill;
import com.enent.models.dto.PayRequest;
import com.enent.repositories.BillRepository;
import com.enent.utils.JsonResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.sql.Date;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    @Autowired
    private BillRepository billRepository;

    @GetMapping
    public ResponseEntity<JsonResponse<List<Bill>>> getAllBills() {
        return ResponseEntity.ok(JsonResponse.success(billRepository.findAll()));
    }

    @GetMapping("/consumer/{consumerNo}")
    public ResponseEntity<JsonResponse<List<Bill>>> getBillsByConsumerNo(@PathVariable String consumerNo) {
        return ResponseEntity.ok(JsonResponse.success(billRepository.findByConsumerNo(consumerNo)));
    }

    @GetMapping("/consumer/{consumerNo}/status/{status}")
    public ResponseEntity<JsonResponse<List<Bill>>> getBillsByConsumerNoAndStatus(@PathVariable String consumerNo,
            @PathVariable String status) {
        return ResponseEntity.ok(JsonResponse.success(billRepository.findByConsumerNoAndStatus(consumerNo, status)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JsonResponse<Bill>> getBillById(@PathVariable int id) {
        Optional<Bill> billOpt = billRepository.findById(id);
        return billOpt.map(bill -> ResponseEntity.ok(JsonResponse.success(bill)))
                .orElseGet(
                        () -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Bill not found")));
    }

    @PostMapping
    public ResponseEntity<JsonResponse<Bill>> createBill(@RequestBody Bill bill) {
        bill.setStatus("Unpaid");
        Bill savedBill = billRepository.save(bill);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(JsonResponse.success("Bill created successfully", savedBill));
    }

    @PostMapping("/pay")
    public ResponseEntity<JsonResponse<Bill>> payBillObj(@RequestBody PayRequest request) {
        Optional<Bill> billOpt = billRepository.findById(request.getBillId());
        if (billOpt.isPresent()) {
            Bill bill = billOpt.get();
            if ("Unpaid".equals(bill.getStatus()) || "Overdue".equals(bill.getStatus())) {
                bill.setStatus("Paid");
                bill.setPaymentMode(request.getPaymentMode());
                bill.setPaymentReference(request.getPaymentReference());
                bill.setPaymentDate(new Date(System.currentTimeMillis()));
                Bill updatedBill = billRepository.save(bill);
                return ResponseEntity.ok(JsonResponse.success("Bill marked as paid", updatedBill));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(JsonResponse.error("Bill is already paid or status invalid"));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Bill not found"));
    }

    @PostMapping("/pay-batch")
    public ResponseEntity<JsonResponse<Void>> payMultipleBills(@RequestBody PayRequest request) {
        List<Integer> ids = request.getBillIds();
        if (ids != null) {
            for (Integer id : ids) {
                Optional<Bill> billOpt = billRepository.findById(id);
                if (billOpt.isPresent()) {
                    Bill bill = billOpt.get();
                    if ("Unpaid".equals(bill.getStatus())) {
                        bill.setStatus("Paid");
                        bill.setPaymentMode(request.getPaymentMode());
                        bill.setPaymentReference(request.getPaymentReference());
                        bill.setPaymentDate(new Date(System.currentTimeMillis()));
                        billRepository.save(bill);
                    }
                }
            }
        }
        return ResponseEntity.ok(JsonResponse.success("Multiple bills marked as paid", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<JsonResponse<Void>> deleteBill(@PathVariable int id) {
        if (billRepository.existsById(id)) {
            billRepository.deleteById(id);
            return ResponseEntity.ok(JsonResponse.success("Bill deleted successfully", null));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(JsonResponse.error("Bill not found"));
    }
}
