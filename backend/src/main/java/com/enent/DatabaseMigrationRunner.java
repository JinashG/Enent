package com.enent;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;

@Component
public class DatabaseMigrationRunner implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        try {
            System.out.println("== RUNNING LEGACY SCHEMA MIGRATIONS ==");

            Integer adminCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE user_type = 'admin'",
                    Integer.class);
            if (adminCount == null || adminCount == 0) {
                System.out.println("== SEEDING INITIAL ADMIN USER ==");
                String hash = org.mindrot.jbcrypt.BCrypt.hashpw("admin123", org.mindrot.jbcrypt.BCrypt.gensalt(8));

                String sql = "INSERT INTO users (customer_id, user_login_id, full_name, email, mobile, password_hash, user_type, account_status, is_first_login) "
                        +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

                jdbcTemplate.update(sql, "ADMIN-CUST-1", "admin", "System Administrator", "admin@enent.com",
                        "9999999999", hash, "admin", "Active", 1);
            }
            /*
             * Commented out for H2 Database compatibility
             * jdbcTemplate.
             * execute("ALTER TABLE bills MODIFY base_amount DECIMAL(10,2) NULL");
             * jdbcTemplate.execute("ALTER TABLE bills MODIFY consumer_id INT NULL");
             * jdbcTemplate.execute("ALTER TABLE bills MODIFY bill_number VARCHAR(20) NULL"
             * );
             * jdbcTemplate.
             * execute("ALTER TABLE bills MODIFY payment_status VARCHAR(50) NULL");
             * try {
             * jdbcTemplate.execute("ALTER TABLE bills DROP INDEX bill_number");
             * } catch (Exception e) {
             * }
             * 
             * jdbcTemplate.execute("ALTER TABLE complaints MODIFY consumer_id INT NULL");
             * jdbcTemplate.
             * execute("ALTER TABLE complaints MODIFY complaint_number VARCHAR(20) NULL");
             * jdbcTemplate.execute("ALTER TABLE complaints MODIFY description TEXT NULL");
             * jdbcTemplate.
             * execute("ALTER TABLE complaints MODIFY complaint_status VARCHAR(50) NULL");
             * jdbcTemplate.
             * execute("ALTER TABLE complaints MODIFY priority VARCHAR(50) NULL");
             * try {
             * jdbcTemplate.execute("ALTER TABLE complaints DROP INDEX complaint_number");
             * } catch (Exception e) {
             * }
             */
            System.out.println("== MIGRATIONS SUCCESSFUL ==");
        } catch (Exception e) {
            System.out.println("Migrations skipped or failed: " + e.getMessage());
        }
    }
}
