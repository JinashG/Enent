-- ===================================================================
-- ENENT UTILITY MANAGEMENT SYSTEM - MySQL Database Schema
-- ===================================================================
-- This schema supports user management, consumer accounts, billing,
-- and complaint tracking with proper relationships and constraints.
-- ===================================================================

-- Drop existing tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS user_consumer_link;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS consumers;
DROP TABLE IF EXISTS users;

-- ===================================================================
-- 1. USERS TABLE
-- ===================================================================
-- Stores all user accounts (both regular users and admins)
-- Supports account suspension and admin privileges
-- ===================================================================

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id VARCHAR(20) UNIQUE NOT NULL,
    user_login_id VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- User type and status
    user_type ENUM('Residential', 'Commercial') NOT NULL DEFAULT 'Residential',
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    account_status ENUM('Active', 'Suspended', 'Deleted') NOT NULL DEFAULT 'Active',
    
    -- Additional details
    address TEXT,
    is_first_login BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    -- Indexes for performance
    INDEX idx_user_login_id (user_login_id),
    INDEX idx_email (email),
    INDEX idx_account_status (account_status),
    INDEX idx_is_admin (is_admin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- 2. CONSUMERS TABLE
-- ===================================================================
-- Stores consumer/connection details
-- Each consumer represents a utility connection point
-- ===================================================================

CREATE TABLE consumers (
    consumer_id INT AUTO_INCREMENT PRIMARY KEY,
    consumer_number VARCHAR(20) UNIQUE NOT NULL,
    
    -- Consumer details
    consumer_type ENUM('Residential', 'Commercial') NOT NULL,
    connection_address TEXT NOT NULL,
    electrical_section ENUM('Office', 'Region', 'Shop') NOT NULL,
    
    -- Meter information
    meter_number VARCHAR(20) UNIQUE NOT NULL,
    sanctioned_load VARCHAR(20),
    
    -- Status
    connection_status ENUM('Active', 'Inactive', 'Disconnected') NOT NULL DEFAULT 'Active',
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_consumer_number (consumer_number),
    INDEX idx_meter_number (meter_number),
    INDEX idx_connection_status (connection_status),
    INDEX idx_electrical_section (electrical_section)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- 3. USER_CONSUMER_LINK TABLE
-- ===================================================================
-- Links users to consumers (many-to-many relationship)
-- One user can have multiple consumers
-- One consumer can only be linked to one user at a time
-- ===================================================================

CREATE TABLE user_consumer_link (
    link_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    consumer_id INT NOT NULL,
    
    -- Link status
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unlinked_at TIMESTAMP NULL,
    
    -- Foreign keys
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE,
    
    -- Ensure one consumer can only be linked to one active user
    UNIQUE KEY unique_active_consumer (consumer_id, is_active),
    
    -- Indexes
    INDEX idx_user_id (user_id),
    INDEX idx_consumer_id (consumer_id),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- 4. BILLS TABLE
-- ===================================================================
-- Stores billing information for each consumer
-- Tracks payment status and dates
-- ===================================================================

CREATE TABLE bills (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    bill_number VARCHAR(20) UNIQUE NOT NULL,
    consumer_id INT NOT NULL,
    
    -- Billing period and dates
    billing_period VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    bill_date DATE NOT NULL,
    due_date DATE NOT NULL,
    disconnection_date DATE,
    
    -- Amounts
    base_amount DECIMAL(10, 2) NOT NULL,
    late_fee DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    
    -- Payment information
    payment_status ENUM('Unpaid', 'Paid', 'Overdue', 'Partial') NOT NULL DEFAULT 'Unpaid',
    payment_date DATE NULL,
    payment_mode VARCHAR(50) NULL,
    transaction_id VARCHAR(100) NULL,
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key
    FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE,
    
    -- Unique constraint: one bill per consumer per period
    UNIQUE KEY unique_consumer_period (consumer_id, billing_period),
    
    -- Indexes
    INDEX idx_bill_number (bill_number),
    INDEX idx_consumer_id (consumer_id),
    INDEX idx_billing_period (billing_period),
    INDEX idx_payment_status (payment_status),
    INDEX idx_due_date (due_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- 5. COMPLAINTS TABLE
-- ===================================================================
-- Stores customer complaints and their resolution status
-- ===================================================================

CREATE TABLE complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_number VARCHAR(20) UNIQUE NOT NULL,
    consumer_id INT NOT NULL,
    
    -- Complaint details
    complaint_type ENUM('Billing Issue', 'Service Interruption', 'Voltage Fluctuation', 'Meter Issue', 'Other') NOT NULL,
    description TEXT NOT NULL,
    
    -- Status tracking
    complaint_status ENUM('Open', 'In Progress', 'Resolved', 'Closed', 'Rejected') NOT NULL DEFAULT 'Open',
    priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
    
    -- Resolution
    resolution_notes TEXT NULL,
    resolved_by INT NULL,
    resolved_at TIMESTAMP NULL,
    
    -- Audit fields
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE,
    FOREIGN KEY (resolved_by) REFERENCES users(user_id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_complaint_number (complaint_number),
    INDEX idx_consumer_id (consumer_id),
    INDEX idx_complaint_status (complaint_status),
    INDEX idx_complaint_type (complaint_type),
    INDEX idx_submitted_at (submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================================
-- SAMPLE DATA INSERTION
-- ===================================================================

-- Insert admin user
INSERT INTO users (customer_id, user_login_id, full_name, email, mobile, password_hash, is_admin, account_status, address)
VALUES 
('CUS00000000', 'admin', 'System Administrator', 'admin@enent.com', '0000000000', 
 '$2a$10$dummyhash', TRUE, 'Active', 'Admin Office'),
('CUS10000001', 'john_d', 'John Doe', 'john@example.com', '9876543210', 
 '$2a$10$dummyhash', FALSE, 'Active', '123 Main St, City'),
('CUS10000002', 'jane_s', 'Jane Smith', 'jane@example.com', '9123456780', 
 '$2a$10$dummyhash', FALSE, 'Active', '456 Business Park, City');

-- Insert consumers
INSERT INTO consumers (consumer_number, consumer_type, connection_address, electrical_section, meter_number, sanctioned_load, connection_status)
VALUES 
('1000000000001', 'Residential', '123 Main St, City', 'Office', 'MTR001', '5 KW', 'Active'),
('1000000000002', 'Commercial', '99 Market St, City', 'Shop', 'MTR002', '10 KW', 'Active'),
('2000000000002', 'Commercial', '456 Business Park, City', 'Region', 'MTR003', '15 KW', 'Active');

-- Link users to consumers
INSERT INTO user_consumer_link (user_id, consumer_id, is_active)
VALUES 
(2, 1, TRUE),  -- John Doe -> Consumer 1
(2, 2, TRUE),  -- John Doe -> Consumer 2
(3, 3, TRUE);  -- Jane Smith -> Consumer 3

-- Insert sample bills
INSERT INTO bills (bill_number, consumer_id, billing_period, bill_date, due_date, disconnection_date, 
                   base_amount, late_fee, total_amount, payment_status)
VALUES 
('BILL2026010001', 1, '2026-01', '2026-01-01', '2026-01-15', '2026-01-25', 1500.00, 0.00, 1500.00, 'Paid'),
('BILL2026010002', 2, '2026-01', '2026-01-01', '2026-01-15', '2026-01-25', 2500.00, 0.00, 2500.00, 'Unpaid'),
('BILL2026010003', 3, '2026-01', '2026-01-01', '2026-01-15', '2026-01-25', 3500.00, 100.00, 3600.00, 'Overdue');

-- Insert sample complaints
INSERT INTO complaints (complaint_number, consumer_id, complaint_type, description, complaint_status, priority)
VALUES 
('CMP9001', 1, 'Billing Issue', 'Bill amount is unusually high for this month.', 'Open', 'Medium'),
('CMP9002', 3, 'Service Interruption', 'Frequent power cuts in afternoon.', 'In Progress', 'High'),
('CMP9003', 1, 'Voltage Fluctuation', 'Voltage drops causing appliance issues.', 'Resolved', 'Medium');

-- ===================================================================
-- USEFUL QUERIES
-- ===================================================================

-- Get all consumers for a user
-- SELECT c.* FROM consumers c
-- JOIN user_consumer_link ucl ON c.consumer_id = ucl.consumer_id
-- WHERE ucl.user_id = ? AND ucl.is_active = TRUE;

-- Get user for a consumer
-- SELECT u.* FROM users u
-- JOIN user_consumer_link ucl ON u.user_id = ucl.user_id
-- WHERE ucl.consumer_id = ? AND ucl.is_active = TRUE;

-- Get unpaid bills for a consumer
-- SELECT * FROM bills WHERE consumer_id = ? AND payment_status = 'Unpaid';

-- Get all active complaints for a consumer
-- SELECT * FROM complaints WHERE consumer_id = ? AND complaint_status != 'Closed';
