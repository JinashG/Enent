package com.enent.models;

import jakarta.persistence.*;
import java.sql.Timestamp;

@Entity
@Table(name = "user_consumer_link")
public class UserConsumerLink {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "link_id")
    private int linkId;
    
    @Column(name = "user_id", nullable = false)
    private int userId;
    
    @Column(name = "consumer_id", nullable = false)
    private int consumerId;
    
    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;
    
    @Column(name = "linked_at", insertable = false, updatable = false)
    private Timestamp linkedAt;
    
    @Column(name = "unlinked_at")
    private Timestamp unlinkedAt;
    
    public UserConsumerLink() {}

    public UserConsumerLink(int userId, int consumerId) {
        this.userId = userId;
        this.consumerId = consumerId;
        this.isActive = true;
    }

    public int getLinkId() { return linkId; }
    public void setLinkId(int linkId) { this.linkId = linkId; }
    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }
    public int getConsumerId() { return consumerId; }
    public void setConsumerId(int consumerId) { this.consumerId = consumerId; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean isActive) { this.isActive = isActive; }
    public Timestamp getLinkedAt() { return linkedAt; }
    public void setLinkedAt(Timestamp linkedAt) { this.linkedAt = linkedAt; }
    public Timestamp getUnlinkedAt() { return unlinkedAt; }
    public void setUnlinkedAt(Timestamp unlinkedAt) { this.unlinkedAt = unlinkedAt; }
}
