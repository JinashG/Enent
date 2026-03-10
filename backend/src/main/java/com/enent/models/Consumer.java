package com.enent.models;

import jakarta.persistence.*;
import java.sql.Timestamp;

@Entity
@Table(name = "consumers")
public class Consumer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "consumer_id")
    private int id;

    @Column(name = "consumer_number", unique = true, nullable = false, length = 20)
    private String consumerNo;

    @Column(name = "consumer_type", nullable = false)
    private String consumerType;

    @Column(name = "connection_address", nullable = false, columnDefinition = "TEXT")
    private String address;

    @Column(name = "electrical_section", nullable = false)
    private String electricalSection;

    @Column(name = "meter_number", unique = true, nullable = false, length = 20)
    private String meterNumber;

    @Column(name = "sanctioned_load", length = 20)
    private String sanctionedLoad;

    @Column(name = "connection_status", nullable = false)
    private String status = "Active";

    @Column(name = "created_at", insertable = false, updatable = false)
    private Timestamp createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private Timestamp updatedAt;

    public Consumer() {
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getConsumerNo() {
        return consumerNo;
    }

    public void setConsumerNo(String consumerNo) {
        this.consumerNo = consumerNo;
    }

    public String getConsumerType() {
        return consumerType;
    }

    public void setConsumerType(String consumerType) {
        this.consumerType = consumerType;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getElectricalSection() {
        return electricalSection;
    }

    public void setElectricalSection(String electricalSection) {
        this.electricalSection = electricalSection;
    }

    public String getMeterNumber() {
        return meterNumber;
    }

    public void setMeterNumber(String meterNumber) {
        this.meterNumber = meterNumber;
    }

    public String getSanctionedLoad() {
        return sanctionedLoad;
    }

    public void setSanctionedLoad(String sanctionedLoad) {
        this.sanctionedLoad = sanctionedLoad;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
    }

    public Timestamp getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Timestamp updatedAt) {
        this.updatedAt = updatedAt;
    }
}
