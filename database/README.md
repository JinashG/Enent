# Enent Utility Management System - Database Setup

## Overview
This directory contains database schema and initialization code for the Enent Utility Management System. The system supports both **Apache Derby** (embedded Java database) and **MySQL** (production database).

## Database Structure

### Tables

1. **users** - User accounts (customers and admins)
   - Primary Key: `user_id`
   - Unique: `customer_id`, `user_login_id`, `email`
   - Features: Admin flag, account status (Active/Suspended/Deleted)

2. **consumers** - Utility connection points
   - Primary Key: `consumer_id`
   - Unique: `consumer_number`, `meter_number`
   - Features: Connection status, meter details, sanctioned load

3. **user_consumer_link** - Links users to consumers
   - Relationship: One user → Many consumers, One consumer → One user
   - Features: Active/inactive tracking, link/unlink timestamps

4. **bills** - Billing information
   - Primary Key: `bill_id`
   - Unique: `bill_number`, `(consumer_id, billing_period)`
   - Features: Payment tracking, late fees, transaction details

5. **complaints** - Customer complaints
   - Primary Key: `complaint_id`
   - Features: Status tracking, priority levels, resolution notes

## Files

- `schema.sql` - MySQL database schema with sample data
- `DatabaseInitializer.java` - Java class for database initialization
- `database.properties` - Database configuration (create this file)

## Setup Instructions

### Option 1: MySQL Database

#### Prerequisites
- MySQL Server 5.7+ or 8.0+
- MySQL JDBC Driver (`mysql-connector-java-8.0.x.jar`)

#### Steps

1. **Create database.properties file:**
```properties
# MySQL Configuration
mysql.driver=com.mysql.cj.jdbc.Driver
mysql.url=jdbc:mysql://localhost:3306/enent_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
mysql.user=root
mysql.password=your_password_here
```

2. **Run SQL script directly:**
```bash
mysql -u root -p < schema.sql
```

3. **Or use Java initializer:**
```bash
# Compile
javac -cp .:mysql-connector-java-8.0.x.jar DatabaseInitializer.java

# Run
java -cp .:mysql-connector-java-8.0.x.jar com.enent.database.DatabaseInitializer mysql
```

### Option 2: Apache Derby Database

#### Prerequisites
- Apache Derby 10.14+ (`derby.jar`, `derbytools.jar`)
- Java 8+

#### Steps

1. **Run Java initializer:**
```bash
# Compile
javac -cp .:derby.jar DatabaseInitializer.java

# Run
java -cp .:derby.jar com.enent.database.DatabaseInitializer derby
```

This will create an embedded database in the `enentDB` directory.

## Sample Data

The initialization includes sample data:

### Users
| Login ID | Password | Role | Status |
|----------|----------|------|--------|
| admin | admin123 | Admin | Active |
| john_d | password123 | User | Active |
| jane_s | password123 | User | Active |

### Consumers
- 3 sample consumers linked to users
- Mix of Residential and Commercial types
- Different electrical sections (Office, Shop, Region)

### Bills
- 3 sample bills (Paid, Unpaid, Overdue)
- Different billing periods and amounts

### Complaints
- 3 sample complaints with different statuses
- Various complaint types and priorities

## Database Configuration

### MySQL Connection Parameters

Update these in `DatabaseInitializer.java` or `database.properties`:

```java
private static final String MYSQL_URL = "jdbc:mysql://localhost:3306/enent_db";
private static final String MYSQL_USER = "root";
private static final String MYSQL_PASSWORD = "your_password_here";
```

### Derby Connection Parameters

Default Derby configuration:
```java
private static final String DERBY_URL = "jdbc:derby:enentDB;create=true";
```

## Usage Examples

### Java Code Examples

```java
// Initialize MySQL database
DatabaseInitializer.initializeDatabase("mysql");

// Initialize Derby database
DatabaseInitializer.initializeDatabase("derby");
```

### SQL Query Examples

```sql
-- Get all consumers for a user
SELECT c.* FROM consumers c
JOIN user_consumer_link ucl ON c.consumer_id = ucl.consumer_id
WHERE ucl.user_id = 2 AND ucl.is_active = TRUE;

-- Get unpaid bills for a consumer
SELECT * FROM bills 
WHERE consumer_id = 1 AND payment_status = 'Unpaid';

-- Get active complaints
SELECT * FROM complaints 
WHERE complaint_status IN ('Open', 'In Progress');

-- Get user with consumer count
SELECT u.*, COUNT(ucl.consumer_id) as consumer_count
FROM users u
LEFT JOIN user_consumer_link ucl ON u.user_id = ucl.user_id AND ucl.is_active = TRUE
GROUP BY u.user_id;
```

## Important Notes

### Account Status
- **Active**: Normal account, can login
- **Suspended**: Temporarily disabled, cannot login
- **Deleted**: Soft delete, cannot login (use `deleted_at` timestamp)

### Admin Flag
- `is_admin = TRUE`: Full admin access
- `is_admin = FALSE`: Regular user access

### Consumer Linking
- One consumer can only be linked to ONE active user at a time
- One user can have MULTIPLE consumers
- Use `is_active` flag to track current links
- Historical links are preserved with `unlinked_at` timestamp

## Troubleshooting

### MySQL Connection Issues
```
Error: Access denied for user 'root'@'localhost'
Solution: Update password in DatabaseInitializer.java
```

### Derby Database Locked
```
Error: Another instance of Derby may have already booted the database
Solution: Close all Derby connections and delete derby.log
```

### Foreign Key Constraints
```
Error: Cannot delete or update a parent row
Solution: Delete child records first (bills, complaints, links)
```

## Migration from localStorage

To migrate existing localStorage data to database:

1. Export localStorage data from browser console:
```javascript
console.log(JSON.stringify({
    users: JSON.parse(localStorage.getItem('customers')),
    consumers: JSON.parse(localStorage.getItem('consumers')),
    bills: JSON.parse(localStorage.getItem('bills')),
    complaints: JSON.parse(localStorage.getItem('complaints'))
}));
```

2. Create SQL INSERT statements from the exported data
3. Run the INSERT statements against your database

## Security Recommendations

1. **Password Hashing**: Use BCrypt or PBKDF2 for password hashing
   ```java
   // Example with BCrypt
   String hashedPassword = BCrypt.hashpw(plainPassword, BCrypt.gensalt(12));
   ```

2. **SQL Injection Prevention**: Always use PreparedStatements
   ```java
   PreparedStatement pstmt = conn.prepareStatement(
       "SELECT * FROM users WHERE user_login_id = ?"
   );
   pstmt.setString(1, username);
   ```

3. **Connection Pooling**: Use HikariCP or Apache DBCP for production

4. **Database User Privileges**: Create separate database users with limited privileges

## License
Copyright © 2026 Enent Utility Services
