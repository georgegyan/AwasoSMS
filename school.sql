-- ========================================
-- Awaso Academy International - Database Setup
-- ========================================

-- Create the database
CREATE DATABASE IF NOT EXISTS school CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE school;

-- ========================================
-- USERS TABLE (Admin, Teachers, Parents)
-- ========================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin','teacher') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (full_name, username, password, role)
VALUES ('System Administrator', 'admin', '$2b$10$V0tJmXo9.9HfuyUu3nZG0uQclJQGZo4PMBVjC2zVnOZyKq7Xa8uee', 'admin');


-- ========================================
-- STUDENTS TABLE
-- ========================================
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  class_name VARCHAR(50) NOT NULL,
  gender ENUM('Male', 'Female') NOT NULL,
  date_of_birth DATE NOT NULL,
  parent_name VARCHAR(100),
  parent_contact VARCHAR(15),
  date_registered TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- TEACHERS TABLE
-- ========================================
CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  subject VARCHAR(100),
  contact VARCHAR(15),
  email VARCHAR(100),
  salary DECIMAL(10,2) DEFAULT 0.00,
  date_joined DATE,
  date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- CLASSES TABLE
-- ========================================
CREATE TABLE classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_name VARCHAR(50) NOT NULL UNIQUE,
  teacher_id INT,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
);

-- ========================================
-- GRADES TABLE (Terminal Report)
-- ========================================
CREATE TABLE grades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject VARCHAR(100) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  term ENUM('1st Term', '2nd Term', '3rd Term') NOT NULL,
  academic_year VARCHAR(20),
  remarks VARCHAR(255),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- ========================================
-- FEES TABLE
-- ========================================
CREATE TABLE fees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  amount_paid DECIMAL(10,2) NOT NULL,
  term ENUM('1st Term', '2nd Term', '3rd Term') NOT NULL,
  academic_year VARCHAR(20),
  date_paid TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  receipt_number VARCHAR(50) UNIQUE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- ========================================
-- PAYSLIPS TABLE
-- ========================================
CREATE TABLE payslips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_id INT NOT NULL,
  month VARCHAR(20) NOT NULL,
  year INT NOT NULL,
  base_salary DECIMAL(10,2),
  bonus DECIMAL(10,2) DEFAULT 0.00,
  total_paid DECIMAL(10,2),
  date_issued TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);

-- ========================================
-- SAMPLE ADMIN ACCOUNT
-- ========================================
INSERT INTO users (full_name, email, password, role)
VALUES ('Admin User', 'admin@awasoacademy.com', 'admin123', 'admin');
