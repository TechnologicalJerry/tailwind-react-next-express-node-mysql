-- =====================================================
-- Drop Tables Script
-- =====================================================
-- WARNING: This will delete all data in the tables!
-- Use with caution. Only run if you want to reset the database.
-- =====================================================

USE `swagger-typescript-express-node-mysql`;

-- Drop tables in reverse order of dependencies
-- (Drop child tables before parent tables due to foreign keys)

DROP TABLE IF EXISTS `sessions`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `users`;

-- Optional: Drop the database entirely
-- DROP DATABASE IF EXISTS `swagger-typescript-express-node-mysql`;
