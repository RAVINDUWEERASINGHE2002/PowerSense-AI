-- PowerSense AI - Reproducible MySQL Database Initialization Script
-- Safe & idempotent: creates the database and table only if they do not already exist.
-- Does not drop tables or overwrite existing appliance records.

CREATE DATABASE IF NOT EXISTS `powersense_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE `powersense_db`;

CREATE TABLE IF NOT EXISTS `appliances` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `power_watts` FLOAT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
