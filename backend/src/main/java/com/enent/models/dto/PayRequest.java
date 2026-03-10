package com.enent.models.dto;

import java.util.List;

public class PayRequest {
    private Integer billId;
    private List<Integer> billIds;
    private String paymentMode;
    private String paymentReference;

    public PayRequest() {
    }

    public Integer getBillId() {
        return billId;
    }

    public void setBillId(Integer billId) {
        this.billId = billId;
    }

    public List<Integer> getBillIds() {
        return billIds;
    }

    public void setBillIds(List<Integer> billIds) {
        this.billIds = billIds;
    }

    public String getPaymentMode() {
        return paymentMode;
    }

    public void setPaymentMode(String paymentMode) {
        this.paymentMode = paymentMode;
    }

    public String getPaymentReference() {
        return paymentReference;
    }

    public void setPaymentReference(String paymentReference) {
        this.paymentReference = paymentReference;
    }
}
