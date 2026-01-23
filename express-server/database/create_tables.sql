-- =====================================================
-- Database Schema for Express TypeScript MySQL API
-- =====================================================
-- This script creates all necessary tables for the API
-- Tables: users, sessions (auth), products
-- =====================================================

-- Create database (if it doesn't exist)
CREATE DATABASE IF NOT EXISTS `swagger-typescript-express-node-mysql` 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `swagger-typescript-express-node-mysql`;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
-- Stores user account information and authentication data
-- =====================================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `first_name` VARCHAR(100) NOT NULL COMMENT 'User first name',
  `last_name` VARCHAR(100) NOT NULL COMMENT 'User last name',
  `user_name` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Unique username',
  `email` VARCHAR(255) NOT NULL UNIQUE COMMENT 'User email address',
  `password` VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT 'User phone number',
  `gender` ENUM('male', 'female', 'other') DEFAULT NULL COMMENT 'User gender',
  `dob` DATE DEFAULT NULL COMMENT 'Date of birth (YYYY-MM-DD)',
  `role` ENUM('USER', 'ADMIN') DEFAULT 'USER' COMMENT 'User role: USER or ADMIN',
  `reset_token` VARCHAR(255) DEFAULT NULL COMMENT 'Password reset token',
  `reset_token_expiry` DATETIME DEFAULT NULL COMMENT 'Password reset token expiration',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Account creation timestamp',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
  
  -- Indexes for performance
  INDEX `idx_email` (`email`),
  INDEX `idx_user_name` (`user_name`),
  INDEX `idx_reset_token` (`reset_token`),
  INDEX `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='User accounts and authentication information';

-- =====================================================
-- 2. SESSIONS TABLE (AUTH)
-- =====================================================
-- Tracks user login sessions and JWT tokens
-- =====================================================
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL COMMENT 'Reference to users table',
  `token` VARCHAR(500) NOT NULL COMMENT 'JWT authentication token',
  `status` BOOLEAN DEFAULT TRUE COMMENT 'Session status: true=active, false=logged out',
  `login_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Login timestamp',
  `logout_at` TIMESTAMP NULL DEFAULT NULL COMMENT 'Logout timestamp',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Session creation timestamp',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
  
  -- Indexes for performance
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_token` (`token`(255)),
  INDEX `idx_status` (`status`),
  INDEX `idx_login_at` (`login_at`),
  
  -- Foreign key constraint
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='User authentication sessions and tokens';

-- =====================================================
-- 3. PRODUCTS TABLE
-- =====================================================
-- Stores product information and inventory
-- =====================================================
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL COMMENT 'Product name',
  `description` TEXT DEFAULT NULL COMMENT 'Product description',
  `price` DECIMAL(10, 2) NOT NULL COMMENT 'Product price',
  `stock` INT NOT NULL DEFAULT 0 COMMENT 'Available stock quantity',
  `category` VARCHAR(100) NOT NULL COMMENT 'Product category',
  `created_by` INT NOT NULL COMMENT 'User ID who created the product',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Product creation timestamp',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
  
  -- Indexes for performance
  INDEX `idx_category` (`category`),
  INDEX `idx_created_by` (`created_by`),
  INDEX `idx_price` (`price`),
  INDEX `idx_name` (`name`),
  INDEX `idx_stock` (`stock`),
  
  -- Foreign key constraint
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Product catalog and inventory';

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================
-- Uncomment the following to verify table creation:

-- SHOW TABLES;
-- DESCRIBE users;
-- DESCRIBE sessions;
-- DESCRIBE products;

-- =====================================================
-- NOTES
-- =====================================================
-- 1. All tables use InnoDB engine for transaction support
-- 2. UTF8MB4 charset for full Unicode support (emojis, etc.)
-- 3. Timestamps are automatically managed
-- 4. Foreign keys use CASCADE delete for data integrity
-- 5. Indexes are created for frequently queried columns
-- 
-- To create your first admin user:
-- Option 1: Use the /api/auth/signup endpoint, then update role to ADMIN
-- Option 2: Manually insert with bcrypt-hashed password
-- 
-- Example manual insert (replace password_hash with actual bcrypt hash):
-- INSERT INTO users (first_name, last_name, user_name, email, password, role)
-- VALUES ('Admin', 'User', 'admin', 'admin@example.com', 'password_hash', 'ADMIN');
-- =====================================================
