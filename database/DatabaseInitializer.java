package com.enent.database;

import java.sql.*;

/**
 * Database Initializer for Enent Utility Management System
 * 
 * This class handles database connection and table creation for both:
 * - Apache Derby (Embedded Java Database)
 * - MySQL (Production Database)
 * 
 * Usage:
 *   DatabaseInitializer.initializeDatabase("derby"); // For Derby
 *   DatabaseInitializer.initializeDatabase("mysql");  // For MySQL
 */
public class DatabaseInitializer {
    
    // Derby Configuration
    private static final String DERBY_DRIVER = "org.apache.derby.jdbc.EmbeddedDriver";
    private static final String DERBY_URL = "jdbc:derby:enentDB;create=true";
    
    // MySQL Configuration
    private static final String MYSQL_DRIVER = "com.mysql.cj.jdbc.Driver";
    private static final String MYSQL_URL = "jdbc:mysql://localhost:3306/enent_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC";
    private static final String MYSQL_USER = "root";
    private static final String MYSQL_PASSWORD = "your_password_here";
    
    /**
     * Main method to initialize database
     */
    public static void main(String[] args) {
        String dbType = args.length > 0 ? args[0] : "derby";
        initializeDatabase(dbType);
    }
    
    /**
     * Initialize database based on type
     * @param dbType "derby" or "mysql"
     */
    public static void initializeDatabase(String dbType) {
        Connection conn = null;
        try {
            if ("mysql".equalsIgnoreCase(dbType)) {
                conn = getMySQLConnection();
                System.out.println("Connected to MySQL database");
            } else {
                conn = getDerbyConnection();
                System.out.println("Connected to Derby database");
            }
            
            createTables(conn, dbType);
            insertSampleData(conn);
            
            System.out.println("Database initialized successfully!");
            
        } catch (Exception e) {
            System.err.println("Error initializing database: " + e.getMessage());
            e.printStackTrace();
        } finally {
            closeConnection(conn);
        }
    }
    
    /**
     * Get Derby database connection
     */
    private static Connection getDerbyConnection() throws SQLException, ClassNotFoundException {
        Class.forName(DERBY_DRIVER);
        return DriverManager.getConnection(DERBY_URL);
    }
    
    /**
     * Get MySQL database connection
     */
    private static Connection getMySQLConnection() throws SQLException, ClassNotFoundException {
        Class.forName(MYSQL_DRIVER);
        return DriverManager.getConnection(MYSQL_URL, MYSQL_USER, MYSQL_PASSWORD);
    }
    
    /**
     * Create all database tables
     */
    private static void createTables(Connection conn, String dbType) throws SQLException {
        Statement stmt = conn.createStatement();
        
        // Drop existing tables (in correct order due to foreign keys)
        try {
            stmt.execute("DROP TABLE user_consumer_link");
            stmt.execute("DROP TABLE bills");
            stmt.execute("DROP TABLE complaints");
            stmt.execute("DROP TABLE consumers");
            stmt.execute("DROP TABLE users");
            System.out.println("Dropped existing tables");
        } catch (SQLException e) {
            // Tables might not exist, ignore
        }
        
        // Create USERS table
        String createUsersTable = getCreateUsersTableSQL(dbType);
        stmt.execute(createUsersTable);
        System.out.println("Created USERS table");
        
        // Create CONSUMERS table
        String createConsumersTable = getCreateConsumersTableSQL(dbType);
        stmt.execute(createConsumersTable);
        System.out.println("Created CONSUMERS table");
        
        // Create USER_CONSUMER_LINK table
        String createLinkTable = getCreateLinkTableSQL(dbType);
        stmt.execute(createLinkTable);
        System.out.println("Created USER_CONSUMER_LINK table");
        
        // Create BILLS table
        String createBillsTable = getCreateBillsTableSQL(dbType);
        stmt.execute(createBillsTable);
        System.out.println("Created BILLS table");
        
        // Create COMPLAINTS table
        String createComplaintsTable = getCreateComplaintsTableSQL(dbType);
        stmt.execute(createComplaintsTable);
        System.out.println("Created COMPLAINTS table");
        
        stmt.close();
    }
    
    /**
     * Get CREATE USERS table SQL (Derby/MySQL compatible)
     */
    private static String getCreateUsersTableSQL(String dbType) {
        if ("mysql".equalsIgnoreCase(dbType)) {
            return "CREATE TABLE users (" +
                   "user_id INT AUTO_INCREMENT PRIMARY KEY, " +
                   "customer_id VARCHAR(20) UNIQUE NOT NULL, " +
                   "user_login_id VARCHAR(20) UNIQUE NOT NULL, " +
                   "full_name VARCHAR(100) NOT NULL, " +
                   "email VARCHAR(100) UNIQUE NOT NULL, " +
                   "mobile VARCHAR(15) NOT NULL, " +
                   "password_hash VARCHAR(255) NOT NULL, " +
                   "user_type ENUM('Residential', 'Commercial') NOT NULL DEFAULT 'Residential', " +
                   "is_admin BOOLEAN NOT NULL DEFAULT FALSE, " +
                   "account_status ENUM('Active', 'Suspended', 'Deleted') NOT NULL DEFAULT 'Active', " +
                   "address TEXT, " +
                   "is_first_login BOOLEAN NOT NULL DEFAULT TRUE, " +
                   "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, " +
                   "deleted_at TIMESTAMP NULL" +
                   ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        } else {
            // Derby version
            return "CREATE TABLE users (" +
                   "user_id INT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY, " +
                   "customer_id VARCHAR(20) UNIQUE NOT NULL, " +
                   "user_login_id VARCHAR(20) UNIQUE NOT NULL, " +
                   "full_name VARCHAR(100) NOT NULL, " +
                   "email VARCHAR(100) UNIQUE NOT NULL, " +
                   "mobile VARCHAR(15) NOT NULL, " +
                   "password_hash VARCHAR(255) NOT NULL, " +
                   "user_type VARCHAR(20) NOT NULL DEFAULT 'Residential', " +
                   "is_admin BOOLEAN NOT NULL DEFAULT FALSE, " +
                   "account_status VARCHAR(20) NOT NULL DEFAULT 'Active', " +
                   "address VARCHAR(500), " +
                   "is_first_login BOOLEAN NOT NULL DEFAULT TRUE, " +
                   "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "deleted_at TIMESTAMP" +
                   ")";
        }
    }
    
    /**
     * Get CREATE CONSUMERS table SQL
     */
    private static String getCreateConsumersTableSQL(String dbType) {
        if ("mysql".equalsIgnoreCase(dbType)) {
            return "CREATE TABLE consumers (" +
                   "consumer_id INT AUTO_INCREMENT PRIMARY KEY, " +
                   "consumer_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "consumer_type ENUM('Residential', 'Commercial') NOT NULL, " +
                   "connection_address TEXT NOT NULL, " +
                   "electrical_section ENUM('Office', 'Region', 'Shop') NOT NULL, " +
                   "meter_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "sanctioned_load VARCHAR(20), " +
                   "connection_status ENUM('Active', 'Inactive', 'Disconnected') NOT NULL DEFAULT 'Active', " +
                   "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
                   ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        } else {
            return "CREATE TABLE consumers (" +
                   "consumer_id INT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY, " +
                   "consumer_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "consumer_type VARCHAR(20) NOT NULL, " +
                   "connection_address VARCHAR(500) NOT NULL, " +
                   "electrical_section VARCHAR(20) NOT NULL, " +
                   "meter_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "sanctioned_load VARCHAR(20), " +
                   "connection_status VARCHAR(20) NOT NULL DEFAULT 'Active', " +
                   "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP" +
                   ")";
        }
    }
    
    /**
     * Get CREATE USER_CONSUMER_LINK table SQL
     */
    private static String getCreateLinkTableSQL(String dbType) {
        if ("mysql".equalsIgnoreCase(dbType)) {
            return "CREATE TABLE user_consumer_link (" +
                   "link_id INT AUTO_INCREMENT PRIMARY KEY, " +
                   "user_id INT NOT NULL, " +
                   "consumer_id INT NOT NULL, " +
                   "is_active BOOLEAN NOT NULL DEFAULT TRUE, " +
                   "linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "unlinked_at TIMESTAMP NULL, " +
                   "FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE, " +
                   "FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE, " +
                   "UNIQUE KEY unique_active_consumer (consumer_id, is_active)" +
                   ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        } else {
            return "CREATE TABLE user_consumer_link (" +
                   "link_id INT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY, " +
                   "user_id INT NOT NULL, " +
                   "consumer_id INT NOT NULL, " +
                   "is_active BOOLEAN NOT NULL DEFAULT TRUE, " +
                   "linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "unlinked_at TIMESTAMP, " +
                   "FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE, " +
                   "FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE" +
                   ")";
        }
    }
    
    /**
     * Get CREATE BILLS table SQL
     */
    private static String getCreateBillsTableSQL(String dbType) {
        if ("mysql".equalsIgnoreCase(dbType)) {
            return "CREATE TABLE bills (" +
                   "bill_id INT AUTO_INCREMENT PRIMARY KEY, " +
                   "bill_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "consumer_id INT NOT NULL, " +
                   "billing_period VARCHAR(7) NOT NULL, " +
                   "bill_date DATE NOT NULL, " +
                   "due_date DATE NOT NULL, " +
                   "disconnection_date DATE, " +
                   "base_amount DECIMAL(10, 2) NOT NULL, " +
                   "late_fee DECIMAL(10, 2) DEFAULT 0.00, " +
                   "total_amount DECIMAL(10, 2) NOT NULL, " +
                   "payment_status ENUM('Unpaid', 'Paid', 'Overdue', 'Partial') NOT NULL DEFAULT 'Unpaid', " +
                   "payment_date DATE NULL, " +
                   "payment_mode VARCHAR(50) NULL, " +
                   "transaction_id VARCHAR(100) NULL, " +
                   "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, " +
                   "FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE, " +
                   "UNIQUE KEY unique_consumer_period (consumer_id, billing_period)" +
                   ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        } else {
            return "CREATE TABLE bills (" +
                   "bill_id INT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY, " +
                   "bill_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "consumer_id INT NOT NULL, " +
                   "billing_period VARCHAR(7) NOT NULL, " +
                   "bill_date DATE NOT NULL, " +
                   "due_date DATE NOT NULL, " +
                   "disconnection_date DATE, " +
                   "base_amount DECIMAL(10, 2) NOT NULL, " +
                   "late_fee DECIMAL(10, 2) DEFAULT 0.00, " +
                   "total_amount DECIMAL(10, 2) NOT NULL, " +
                   "payment_status VARCHAR(20) NOT NULL DEFAULT 'Unpaid', " +
                   "payment_date DATE, " +
                   "payment_mode VARCHAR(50), " +
                   "transaction_id VARCHAR(100), " +
                   "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE" +
                   ")";
        }
    }
    
    /**
     * Get CREATE COMPLAINTS table SQL
     */
    private static String getCreateComplaintsTableSQL(String dbType) {
        if ("mysql".equalsIgnoreCase(dbType)) {
            return "CREATE TABLE complaints (" +
                   "complaint_id INT AUTO_INCREMENT PRIMARY KEY, " +
                   "complaint_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "consumer_id INT NOT NULL, " +
                   "complaint_type ENUM('Billing Issue', 'Service Interruption', 'Voltage Fluctuation', 'Meter Issue', 'Other') NOT NULL, " +
                   "description TEXT NOT NULL, " +
                   "complaint_status ENUM('Open', 'In Progress', 'Resolved', 'Closed', 'Rejected') NOT NULL DEFAULT 'Open', " +
                   "priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium', " +
                   "resolution_notes TEXT NULL, " +
                   "resolved_by INT NULL, " +
                   "resolved_at TIMESTAMP NULL, " +
                   "submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, " +
                   "FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE, " +
                   "FOREIGN KEY (resolved_by) REFERENCES users(user_id) ON DELETE SET NULL" +
                   ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        } else {
            return "CREATE TABLE complaints (" +
                   "complaint_id INT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY, " +
                   "complaint_number VARCHAR(20) UNIQUE NOT NULL, " +
                   "consumer_id INT NOT NULL, " +
                   "complaint_type VARCHAR(50) NOT NULL, " +
                   "description VARCHAR(1000) NOT NULL, " +
                   "complaint_status VARCHAR(20) NOT NULL DEFAULT 'Open', " +
                   "priority VARCHAR(20) DEFAULT 'Medium', " +
                   "resolution_notes VARCHAR(1000), " +
                   "resolved_by INT, " +
                   "resolved_at TIMESTAMP, " +
                   "submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                   "FOREIGN KEY (consumer_id) REFERENCES consumers(consumer_id) ON DELETE CASCADE, " +
                   "FOREIGN KEY (resolved_by) REFERENCES users(user_id) ON DELETE SET NULL" +
                   ")";
        }
    }
    
    /**
     * Insert sample data
     */
    private static void insertSampleData(Connection conn) throws SQLException {
        // Insert admin and sample users
        String insertUsers = "INSERT INTO users (customer_id, user_login_id, full_name, email, mobile, password_hash, is_admin, account_status, address) VALUES " +
                            "('CUS00000000', 'admin', 'System Administrator', 'admin@enent.com', '0000000000', '$2a$10$dummyhash', TRUE, 'Active', 'Admin Office'), " +
                            "('CUS10000001', 'john_d', 'John Doe', 'john@example.com', '9876543210', '$2a$10$dummyhash', FALSE, 'Active', '123 Main St, City'), " +
                            "('CUS10000002', 'jane_s', 'Jane Smith', 'jane@example.com', '9123456780', '$2a$10$dummyhash', FALSE, 'Active', '456 Business Park, City')";
        
        // Insert consumers
        String insertConsumers = "INSERT INTO consumers (consumer_number, consumer_type, connection_address, electrical_section, meter_number, sanctioned_load, connection_status) VALUES " +
                                "('1000000000001', 'Residential', '123 Main St, City', 'Office', 'MTR001', '5 KW', 'Active'), " +
                                "('1000000000002', 'Commercial', '99 Market St, City', 'Shop', 'MTR002', '10 KW', 'Active'), " +
                                "('2000000000002', 'Commercial', '456 Business Park, City', 'Region', 'MTR003', '15 KW', 'Active')";
        
        // Insert user-consumer links
        String insertLinks = "INSERT INTO user_consumer_link (user_id, consumer_id, is_active) VALUES " +
                            "(2, 1, TRUE), (2, 2, TRUE), (3, 3, TRUE)";
        
        // Insert bills
        String insertBills = "INSERT INTO bills (bill_number, consumer_id, billing_period, bill_date, due_date, disconnection_date, base_amount, late_fee, total_amount, payment_status) VALUES " +
                            "('BILL2026010001', 1, '2026-01', '2026-01-01', '2026-01-15', '2026-01-25', 1500.00, 0.00, 1500.00, 'Paid'), " +
                            "('BILL2026010002', 2, '2026-01', '2026-01-01', '2026-01-15', '2026-01-25', 2500.00, 0.00, 2500.00, 'Unpaid'), " +
                            "('BILL2026010003', 3, '2026-01', '2026-01-01', '2026-01-15', '2026-01-25', 3500.00, 100.00, 3600.00, 'Overdue')";
        
        // Insert complaints
        String insertComplaints = "INSERT INTO complaints (complaint_number, consumer_id, complaint_type, description, complaint_status, priority) VALUES " +
                                 "('CMP9001', 1, 'Billing Issue', 'Bill amount is unusually high for this month.', 'Open', 'Medium'), " +
                                 "('CMP9002', 3, 'Service Interruption', 'Frequent power cuts in afternoon.', 'In Progress', 'High'), " +
                                 "('CMP9003', 1, 'Voltage Fluctuation', 'Voltage drops causing appliance issues.', 'Resolved', 'Medium')";
        
        Statement stmt = conn.createStatement();
        stmt.execute(insertUsers);
        System.out.println("Inserted sample users");
        
        stmt.execute(insertConsumers);
        System.out.println("Inserted sample consumers");
        
        stmt.execute(insertLinks);
        System.out.println("Inserted user-consumer links");
        
        stmt.execute(insertBills);
        System.out.println("Inserted sample bills");
        
        stmt.execute(insertComplaints);
        System.out.println("Inserted sample complaints");
        
        stmt.close();
    }
    
    /**
     * Close database connection
     */
    private static void closeConnection(Connection conn) {
        if (conn != null) {
            try {
                conn.close();
                System.out.println("Database connection closed");
            } catch (SQLException e) {
                System.err.println("Error closing connection: " + e.getMessage());
            }
        }
    }
}
