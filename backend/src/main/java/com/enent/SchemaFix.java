package com.enent;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class SchemaFix {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/enent_db";
        String user = "root";
        String password = "Jinash@2004";

        try (Connection conn = DriverManager.getConnection(url, user, password);
                Statement stmt = conn.createStatement()) {

            // Fix Bills Table
            stmt.executeUpdate("ALTER TABLE bills MODIFY base_amount DECIMAL(10,2) NULL;");
            stmt.executeUpdate("ALTER TABLE bills MODIFY consumer_id INT NULL;");
            // Drop unique index for bill_number if exists, then modify
            try {
                stmt.executeUpdate("ALTER TABLE bills DROP INDEX bill_number;");
            } catch (Exception e) {
            }
            stmt.executeUpdate("ALTER TABLE bills MODIFY bill_number VARCHAR(20) NULL;");
            stmt.executeUpdate("ALTER TABLE bills MODIFY payment_status VARCHAR(50) NULL;");

            // Fix Complaints Table
            stmt.executeUpdate("ALTER TABLE complaints MODIFY consumer_id INT NULL;");
            try {
                stmt.executeUpdate("ALTER TABLE complaints DROP INDEX complaint_number;");
            } catch (Exception e) {
            }
            stmt.executeUpdate("ALTER TABLE complaints MODIFY complaint_number VARCHAR(20) NULL;");
            stmt.executeUpdate("ALTER TABLE complaints MODIFY description TEXT NULL;");
            stmt.executeUpdate("ALTER TABLE complaints MODIFY complaint_status VARCHAR(50) NULL;");

            System.out.println("SCHEMA CONSTRAINTS RELAXED SUCCESSFULLY.");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
