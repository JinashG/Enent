package com.enent.database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;
import java.io.FileInputStream;
import java.io.IOException;

/**
 * Database Connection Manager
 * Handles database connections with support for MySQL and Derby
 * Implements basic connection pooling
 */
public class DatabaseConnection {

    private static DatabaseConnection instance;
    private Connection connection;
    private String dbType;

    // MySQL Configuration
    private static final String MYSQL_DRIVER = "com.mysql.cj.jdbc.Driver";
    private static String MYSQL_URL = "jdbc:mysql://localhost:3306/enent_db?useSSL=false&serverTimezone=UTC";
    private static String MYSQL_USER = "root";
    private static String MYSQL_PASSWORD = "your_password_here";

    // Derby Configuration
    private static final String DERBY_DRIVER = "org.apache.derby.jdbc.EmbeddedDriver";
    private static final String DERBY_URL = "jdbc:derby:enentDB;create=true";

    /**
     * Private constructor for singleton pattern
     */
    private DatabaseConnection(String dbType) {
        this.dbType = dbType;
        try {
            loadConfiguration();
            connect();
        } catch (Exception e) {
            System.err.println("Failed to initialize database connection: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Load database configuration from properties file
     */
    private void loadConfiguration() {
        try {
            Properties props = new Properties();
            FileInputStream fis = new FileInputStream("database/database.properties");
            props.load(fis);

            MYSQL_URL = props.getProperty("mysql.url", MYSQL_URL);
            MYSQL_USER = props.getProperty("mysql.user", MYSQL_USER);
            MYSQL_PASSWORD = props.getProperty("mysql.password", MYSQL_PASSWORD);

            fis.close();
        } catch (IOException e) {
            System.out.println("Using default database configuration");
        }
    }

    /**
     * Get singleton instance
     */
    public static DatabaseConnection getInstance(String dbType) {
        if (instance == null) {
            synchronized (DatabaseConnection.class) {
                if (instance == null) {
                    instance = new DatabaseConnection(dbType);
                }
            }
        }
        return instance;
    }

    /**
     * Get singleton instance (defaults to MySQL)
     */
    public static DatabaseConnection getInstance() {
        return getInstance("mysql");
    }

    /**
     * Establish database connection
     */
    private void connect() throws SQLException, ClassNotFoundException {
        if ("mysql".equalsIgnoreCase(dbType)) {
            Class.forName(MYSQL_DRIVER);
            connection = DriverManager.getConnection(MYSQL_URL, MYSQL_USER, MYSQL_PASSWORD);
            System.out.println("Connected to MySQL database");
        } else {
            Class.forName(DERBY_DRIVER);
            connection = DriverManager.getConnection(DERBY_URL);
            System.out.println("Connected to Derby database");
        }
    }

    /**
     * Get active database connection
     */
    public Connection getConnection() throws SQLException {
        // Check if connection is valid, reconnect if needed
        if (connection == null || connection.isClosed() || !connection.isValid(5)) {
            try {
                connect();
            } catch (ClassNotFoundException e) {
                throw new SQLException("Database driver not found", e);
            }
        }
        return connection;
    }

    /**
     * Close database connection
     */
    public void closeConnection() {
        if (connection != null) {
            try {
                connection.close();
                System.out.println("Database connection closed");
            } catch (SQLException e) {
                System.err.println("Error closing connection: " + e.getMessage());
            }
        }
    }

    /**
     * Test database connection
     */
    public boolean testConnection() {
        try {
            Connection conn = getConnection();
            return conn != null && !conn.isClosed() && conn.isValid(5);
        } catch (SQLException e) {
            System.err.println("Connection test failed: " + e.getMessage());
            return false;
        }
    }
}
