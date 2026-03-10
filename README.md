# Enent Utility Management System

Welcome to the **Enent Utility Management System**. This is a complete full-stack web application designed for utility providers to manage consumers, generate bills, process payments, and resolve service complaints. It features distinct interfaces and functionalities for both regular Consumers and Administrators.

## 🚀 Tech Stack

*   **Frontend**: Angular (TypeScript, HTML, CSS)
*   **Backend**: Java Spring Boot (RESTful APIs)
*   **Database**: H2 (In-memory / File-based persistent relational database)
*   **Security**: bcrypt password hashing, JWT-based Authentication (planned/implemented)

## 📁 Project Structure

The repository is divided into two primary directories:

*   `/backend`: The Spring Boot Java application backend. Handles database operations, API routing, business logic, and security.
*   `/frontend`: The Angular Single Page Application (SPA). Handles user interfaces, navigation, component state, and connects to the backend REST APIs.

## 🔑 Default Accounts

The system automatically seeds an administrator account into the H2 database the very first time the backend boots up.

**System Administrator (Admin Dashboard)**
*   **Login ID**: `admin`
*   **Password**: `admin123`

You can also register as a new regular User through the frontend Registration page to test consumer features.

## ⚙️ How to Run Locally

To run the full stack locally, you need two terminal windows: one for the backend and one for the frontend.

### 1. Starting the Backend (Spring Boot)
The backend uses Maven wrapper and runs on port `8080`.
The system relies on a local, file-based H2 database (`./data/enent_db`). It will automatically create tables and seed the Admin user on the first start.

```bash
cd backend
mvn spring-boot:run
```
*(The API will be available at `http://localhost:8080/api`)*
*(The database can be viewed at `http://localhost:8080/h2-console` using JDBC URL `jdbc:h2:file:./data/enent_db` and username `sa`)*

### 2. Starting the Frontend (Angular)
The frontend uses Node package manager and runs on port `4200`.

```bash
cd frontend
npm install
npm run start
```
*(The UI will be available in your browser at `http://localhost:4200`)*

## 🌟 Core Features

### For Users (Consumers)
*   **Dashboard**: View linked utility connections and at-a-glance summaries.
*   **Bill History**: View past, paid, and currently pending utility bills.
*   **Pay Bills**: Make secure, mock-payments towards unpaid invoices using different payment methods.
*   **Register Complaint**: Formally file service complaints tied directly to their assigned consumer numbers.
*   **Track Complaints**: Check the current fulfillment status (Pending, Processing, Resolved) of previously filed complaints.

### For Administrators
*   **Analytics Dashboard**: View aggregate data metrics including Total Registered Consumers, Lifetime System Revenue, Unpaid Bills count, and Active Complaints needing attention.
*   **Interactive Data Views**: Click on the Admin metric cards to seamlessly hot-swap the interface and view detailed tabular logs of the underlying data (Consumer Directory, Paid Revenue tracking).
*   **Manage Complaints**: A dedicated interface to review and update the status of incoming user complaints.
*   **Generate Bills**: Look up existing users by their ID, select their active utility connection, and generate new invoices that map instantly to the user's pending bills list. 

## 🛠️ Recent Architecture Updates
*   **H2 Database Shift**: The application was securely migrated away from raw MySQL dependencies into a highly portable H2 database engine, making local execution dependency-free.
*   **Dynamic Data Syncing**: The Admin Dashboard actively leverages `ChangeDetectorRef` UI lifecycles and Reactive Data tables to ensure real-time rendering when toggling between data metrics.
