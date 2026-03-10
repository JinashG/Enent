# Enent Utility Management System - Backend API Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication
Currently, authentication is handled via login endpoint. In production, implement JWT tokens.

---

## User API

### 1. Register User
**POST** `/users/register`

**Request Body:**
```json
{
  "customerId": "CUS10000003",
  "userLoginId": "test_user",
  "fullName": "Test User",
  "email": "test@example.com",
  "mobile": "9876543210",
  "passwordHash": "password123",
  "userType": "Residential",
  "isAdmin": false,
  "address": "123 Test Street"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": { ...user object without password... }
}
```

### 2. Login
**POST** `/users/login`

**Request Body:**
```json
{
  "loginId": "john_d",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": { ...user object... }
}
```

### 3. Get All Users (Admin)
**GET** `/users`

### 4. Get User by ID
**GET** `/users/{id}`

### 5. Update User
**PUT** `/users/{id}`

**Request Body:**
```json
{
  "fullName": "Updated Name",
  "email": "newemail@example.com",
  "mobile": "9999999999",
  "userType": "Commercial",
  "address": "New Address"
}
```

### 6. Suspend User
**PUT** `/users/{id}/suspend`

### 7. Activate User
**PUT** `/users/{id}/activate`

### 8. Delete User (Soft Delete)
**DELETE** `/users/{id}`

---

## Consumer API

### 1. Create Consumer
**POST** `/consumers`

**Request Body:**
```json
{
  "consumerNumber": "1000000000004",
  "consumerType": "Residential",
  "connectionAddress": "456 Test Ave",
  "electricalSection": "Office",
  "meterNumber": "MTR004",
  "sanctionedLoad": "5 KW",
  "connectionStatus": "Active"
}
```

### 2. Get All Consumers
**GET** `/consumers`

### 3. Get Consumer by ID
**GET** `/consumers/{id}`

### 4. Get Consumers by User ID
**GET** `/consumers/user/{userId}`

### 5. Update Consumer
**PUT** `/consumers/{id}`

### 6. Link Consumer to User
**POST** `/consumers/{consumerId}/link/{userId}`

### 7. Unlink Consumer from User
**DELETE** `/consumers/{id}/unlink`

### 8. Delete Consumer
**DELETE** `/consumers/{id}`

---

## Bill API

### 1. Create Bill
**POST** `/bills`

**Request Body:**
```json
{
  "billNumber": "BILL2026020001",
  "consumerId": 1,
  "billingPeriod": "2026-02",
  "billDate": "2026-02-01",
  "dueDate": "2026-02-15",
  "disconnectionDate": "2026-02-25",
  "baseAmount": 1500.00,
  "lateFee": 0.00,
  "totalAmount": 1500.00,
  "paymentStatus": "Unpaid"
}
```

### 2. Get All Bills
**GET** `/bills`

### 3. Get Bill by ID
**GET** `/bills/{id}`

### 4. Get Bills by Consumer ID
**GET** `/bills/consumer/{consumerId}`

### 5. Update Bill
**PUT** `/bills/{id}`

### 6. Mark Bill as Paid
**POST** `/bills/{id}/pay`

**Request Body:**
```json
{
  "paymentMode": "Credit Card",
  "transactionId": "TXN123456789"
}
```

### 7. Delete Bill
**DELETE** `/bills/{id}`

---

## Complaint API

### 1. Create Complaint
**POST** `/complaints`

**Request Body:**
```json
{
  "complaintNumber": "CMP9004",
  "consumerId": 1,
  "complaintType": "Billing Issue",
  "description": "Incorrect bill amount",
  "priority": "Medium"
}
```

### 2. Get All Complaints
**GET** `/complaints`

### 3. Get Complaint by ID
**GET** `/complaints/{id}`

### 4. Get Complaints by Consumer ID
**GET** `/complaints/consumer/{consumerId}`

### 5. Get Complaints by Status
**GET** `/complaints/status/{status}`

Status values: `Open`, `In Progress`, `Resolved`, `Closed`, `Rejected`

### 6. **Update Complaint Status** ⚠️ CRITICAL
**PUT** `/complaints/{id}/status`

**Request Body:**
```json
{
  "status": "In Progress",
  "notes": "Working on the issue",
  "resolvedBy": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Complaint status updated successfully",
  "data": { ...updated complaint object... }
}
```

### 7. Update Complaint Priority
**PUT** `/complaints/{id}/priority`

**Request Body:**
```json
{
  "priority": "High"
}
```

### 8. Delete Complaint
**DELETE** `/complaints/{id}`

---

## Error Responses

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict (e.g., email already exists)
- `500` - Internal Server Error

---

## Frontend Integration Example

```javascript
// Login example
async function login(loginId, password) {
    const response = await fetch('http://localhost:8080/api/users/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ loginId, password })
    });
    
    const result = await response.json();
    
    if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.data));
        return result.data;
    } else {
        throw new Error(result.error);
    }
}

// Update complaint status example
async function updateComplaintStatus(complaintId, status, notes, resolvedBy) {
    const response = await fetch(`http://localhost:8080/api/complaints/${complaintId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, notes, resolvedBy })
    });
    
    const result = await response.json();
    
    if (result.success) {
        return result.data;
    } else {
        throw new Error(result.error);
    }
}
```

---

## Deployment

### Required Dependencies

Add to `pom.xml` (Maven) or download JARs:

```xml
<!-- MySQL Connector -->
<dependency>
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
    <version>8.0.33</version>
</dependency>

<!-- Gson for JSON -->
<dependency>
    <groupId>com.google.code.gson</groupId>
    <artifactId>gson</artifactId>
    <version>2.10.1</version>
</dependency>

<!-- BCrypt for password hashing -->
<dependency>
    <groupId>org.mindrot</groupId>
    <artifactId>jbcrypt</artifactId>
    <version>0.4</version>
</dependency>

<!-- Servlet API -->
<dependency>
    <groupId>javax.servlet</groupId>
    <artifactId>javax.servlet-api</artifactId>
    <version>3.1.0</version>
    <scope>provided</scope>
</dependency>
```

### Deployment Steps

1. **Configure Database:**
   - Update `database/database.properties` with MySQL credentials
   - Run `database/schema.sql` to create tables

2. **Compile Java Code:**
   ```bash
   javac -cp "lib/*" -d bin src/com/enent/**/*.java
   ```

3. **Create WAR file:**
   ```bash
   jar -cvf enent-api.war -C bin . -C WEB-INF .
   ```

4. **Deploy to Tomcat:**
   - Copy `enent-api.war` to Tomcat's `webapps` directory
   - Start Tomcat
   - Access API at `http://localhost:8080/enent-api/api/`

5. **Update Frontend:**
   - Change all `localStorage` calls to API calls
   - Update base URL in frontend JavaScript

---

## Testing with Postman

Import the following collection:

1. Create a new collection "Enent API"
2. Add requests for each endpoint
3. Test authentication flow
4. Test CRUD operations
5. **Test complaint status update** (critical feature)

---

## Security Notes

⚠️ **Production Checklist:**
- [ ] Implement JWT authentication
- [ ] Change CORS to specific origin
- [ ] Use HTTPS
- [ ] Add rate limiting
- [ ] Implement input validation
- [ ] Add SQL injection protection (already using PreparedStatements)
- [ ] Add logging and monitoring
- [ ] Secure database credentials (environment variables)
