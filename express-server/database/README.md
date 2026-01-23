# Database Setup

## Prerequisites
- MySQL 5.7+ or MariaDB 10.3+
- MySQL client or MySQL Workbench

## Setup Instructions

1. **Create the database and tables:**
   ```bash
   mysql -u root -p < database/schema.sql
   ```

   Or manually:
   ```sql
   source database/schema.sql;
   ```

2. **Update your `.env` file** with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=swagger-typescript-express-node-mysql
   ```

3. **Default Admin User:**
   - Email: `admin@example.com`
   - Password: You need to create this manually or use the signup endpoint
   - **Important:** Change the default admin password after first login!

## Database Schema

### Users Table
- Stores user information including authentication details
- Supports password reset tokens
- Roles: USER, ADMIN

### Products Table
- Stores product information
- Linked to users via `created_by` foreign key
- Includes price, stock, and category

### Sessions Table
- Tracks user login sessions
- Stores JWT tokens
- Tracks login/logout timestamps
- Status field indicates active/inactive sessions

## Indexes
- Email and username indexes for fast lookups
- Category and price indexes for product queries
- Token indexes for session management
- Foreign key indexes for joins

## Notes
- All tables use InnoDB engine for transaction support
- UTF8MB4 charset for full Unicode support
- Timestamps are automatically managed
- Foreign keys use CASCADE delete for data integrity
