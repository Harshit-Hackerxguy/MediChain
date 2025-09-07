-- MediChain AI - MySQL Database Schema
-- Version 1.1
-- Added comments to clarify database selection for MySQL Workbench users.

-- Step 1: Create the database.
-- It's safe to run this multiple times. It will not delete your database if it already exists.
CREATE DATABASE IF NOT EXISTS medichain_db;

-- Step 2: Select the database to use for the next commands.
-- !! IMPORTANT !!: This line tells MySQL where to create the tables.
-- If you get "Error 1046: No database selected", ensure this line has been executed.
-- In MySQL Workbench, you can also double-click 'medichain_db' in the Schemas sidebar.
USE medichain_db;


-- Table for storing user accounts (admins, hospital staff, etc.)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL, -- In a real app, this should be a hashed password
  `role` ENUM('admin', 'hospital_staff', 'patient', 'supplier') NOT NULL DEFAULT 'patient',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table for storing supplier information
CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(255),
  `contact_person` VARCHAR(255),
  `contact_phone` VARCHAR(20),
  `rating` DECIMAL(2,1) DEFAULT 5.0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table for storing hospital information and bed availability
CREATE TABLE IF NOT EXISTS `hospitals` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `beds_total` INT NOT NULL,
  `beds_available` INT NOT NULL,
  `icu_beds_total` INT NOT NULL,
  `icu_beds_available` INT NOT NULL,
  `rating` DECIMAL(2,1) DEFAULT 5.0,
  `latitude` DECIMAL(10, 8),
  `longitude` DECIMAL(11, 8),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table for medical inventory
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `item_name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(255) NOT NULL,
  `current_stock` INT NOT NULL DEFAULT 0,
  `min_threshold` INT NOT NULL DEFAULT 10,
  `status` ENUM('Good', 'Low Stock', 'Out of Stock') NOT NULL DEFAULT 'Good',
  `supplier_id` INT,
  `last_ordered_date` DATE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Table for storing contact form submissions
CREATE TABLE IF NOT EXISTS `contact_submissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Table for doctors
CREATE TABLE IF NOT EXISTS `doctors` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `specialty` VARCHAR(255) NOT NULL,
    `hospital_id` INT,
    `is_available` BOOLEAN DEFAULT true,
    `rating` DECIMAL(2,1) DEFAULT 5.0,
    FOREIGN KEY (`hospital_id`) REFERENCES `hospitals`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;


-- --- SAMPLE DATA INSERTION ---
-- Note: It's good practice to clear tables before inserting sample data to avoid duplicates on re-run.
-- For this setup, we assume a fresh database.

-- Sample Users (passwords are not hashed for simplicity)
INSERT INTO `users` (`email`, `password`, `role`) VALUES
('admin@medichain.com', 'adminpassword', 'admin'),
('staff@citygeneral.com', 'staffpass123', 'hospital_staff'),
('patient@example.com', 'patientpass', 'patient'),
('supplier@example.com', 'supplierpass', 'supplier');


-- Sample Suppliers
INSERT INTO `suppliers` (`name`, `category`, `contact_phone`, `rating`) VALUES
('MedTech Instruments', 'Surgical & Monitoring Equipment', '+919876543210', 4.8),
('PharmaCorp Solutions', 'Pharmaceuticals & Vaccines', '+919123456789', 4.5),
('BioMed Supplies', 'Laboratory & Testing Kits', '+918765432109', 4.7);

-- Sample Hospitals
INSERT INTO `hospitals` (`name`, `address`, `beds_total`, `beds_available`, `icu_beds_total`, `icu_beds_available`, `rating`) VALUES
('City General Hospital', '123 Health St, Metro City', 200, 150, 20, 15, 4.5),
('Apollo Medical Center', '456 Wellness Ave, Downtown', 350, 280, 40, 32, 4.8),
('Fortis Healthcare', '789 Cure Blvd, Suburbia', 150, 95, 15, 8, 4.3);

-- Sample Inventory Items
INSERT INTO `inventory` (`item_name`, `category`, `current_stock`, `min_threshold`, `status`, `supplier_id`) VALUES
('Ventilators', 'Equipment', 5, 10, 'Low Stock', 1),
('Surgical Masks', 'Consumables', 5000, 1000, 'Good', 2),
('IV Kits', 'Consumables', 300, 100, 'Good', 1),
('Gauze', 'Consumables', 800, 200, 'Good', 3),
('Syringes (5ml)', 'Consumables', 1200, 500, 'Good', 2),
('Defibrillators', 'Equipment', 3, 5, 'Low Stock', 1),
('Rapid Test Kits', 'Testing', 0, 50, 'Out of Stock', 3);

-- Sample Doctors
INSERT INTO `doctors` (`name`, `specialty`, `hospital_id`, `is_available`, `rating`) VALUES
('Dr. Rajesh Sharma', 'Cardiology', 1, true, 4.9),
('Dr. Priya Singh', 'Neurology', 2, false, 4.7),
('Dr. Anjali Mehta', 'Pediatrics', 1, true, 4.8);


-- --- END OF SCHEMA ---

