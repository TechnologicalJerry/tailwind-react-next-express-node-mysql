# SQL Scripts Documentation

This directory contains SQL scripts for setting up the database schema.

## Files

### 1. `create_tables.sql`
Complete script to create all database tables:
- **users** - User accounts and authentication
- **sessions** - User login sessions and JWT tokens (auth)
- **products** - Product catalog and inventory

### 2. `drop_tables.sql`
Script to drop all tables (use with caution - deletes all data)

### 3. `schema.sql`
Original schema file (same as create_tables.sql but without detailed comments)

## Quick Start

### Option 1: Using MySQL Command Line

```bash
# Create tables
mysql -u root -p < database/create_tables.sql

# Or if database already exists
mysql -u root -p your_database_name < database/create_tables.sql
```

### Option 2: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. File → Open SQL Script
4. Select `create_tables.sql`
5. Execute the script (⚡ button)

### Option 3: Using MySQL CLI

```sql
-- Connect to MySQL
mysql -u root -p

-- Run the script
source /path/to/database/create_tables.sql;

-- Or copy and paste the contents directly
```

## Table Structure

### Users Table
- Stores user account information
- Fields: id, first_name, last_name, user_name, email, password, phone, gender, dob, role, reset_token, reset_token_expiry
- Indexes: email, user_name, reset_token, role
- Default role: USER

### Sessions Table (Auth)
- Tracks user login sessions
- Fields: id, user_id, token, status, login_at, logout_at
- Foreign Key: user_id → users(id)
- Indexes: user_id, token, status, login_at

### Products Table
- Stores product information
- Fields: id, name, description, price, stock, category, created_by
- Foreign Key: created_by → users(id)
- Indexes: category, created_by, price, name, stock

## Verification

After running the script, verify tables were created:

```sql
USE `swagger-typescript-express-node-mysql`;

-- List all tables
SHOW TABLES;

-- Check table structure
DESCRIBE users;
DESCRIBE sessions;
DESCRIBE products;

-- Check indexes
SHOW INDEX FROM users;
SHOW INDEX FROM sessions;
SHOW INDEX FROM products;
```

## Creating Your First Admin User

### Method 1: Via API (Recommended)
1. Start your server
2. Use Postman or curl to call `/api/auth/signup`
3. Update the user role to ADMIN:
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
   ```

### Method 2: Manual Insert
```sql
-- Generate a bcrypt hash first (use Node.js or online tool)
-- Example: password "admin123" hashed with bcrypt
INSERT INTO users (first_name, last_name, user_name, email, password, role)
VALUES ('Admin', 'User', 'admin', 'admin@example.com', '$2b$10$hashed_password_here', 'ADMIN');
```

To generate bcrypt hash in Node.js:
```javascript
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('your-password', 10);
console.log(hash);
```

## Troubleshooting

### Error: Table already exists
- Tables are created with `IF NOT EXISTS`, so this shouldn't happen
- If you need to recreate, use `drop_tables.sql` first

### Error: Foreign key constraint fails
- Make sure to create tables in order: users → sessions/products
- Or drop tables in reverse order if recreating

### Error: Access denied
- Make sure you have CREATE privileges
- Check your MySQL user permissions

### Character encoding issues
- All tables use utf8mb4 for full Unicode support
- Make sure your MySQL connection uses utf8mb4

## Database Configuration

Update your `.env` file with correct database credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=swagger-typescript-express-node-mysql
```

## Notes

- All timestamps are automatically managed
- Foreign keys use CASCADE delete (deleting a user deletes their sessions and products)
- Indexes are optimized for common query patterns
- All tables use InnoDB engine for transaction support
