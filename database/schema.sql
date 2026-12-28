-- ============================================================
-- Smart Local Tourism Business Portal - MySQL Database Schema
-- Compatible with MySQL 8.0+ / MariaDB 10.4+
-- ============================================================

CREATE DATABASE IF NOT EXISTS `smart_tourism_portal`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `smart_tourism_portal`;

-- ------------------------------------------------------------
-- 1. Users (Tourists & Admins)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL UNIQUE,
  `phone` VARCHAR(30) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `bio` VARCHAR(300) DEFAULT '',
  `city` VARCHAR(100) DEFAULT '',
  `avatar_initials` VARCHAR(4) DEFAULT '',
  `status` ENUM('active', 'blocked') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. Tourist Places / Destinations
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `places` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(180) NOT NULL UNIQUE,
  `category` ENUM('Hill Station', 'Backwaters', 'Heritage', 'Waterfall', 'Beach', 'Wildlife & Nature', 'Lake') NOT NULL,
  `location` VARCHAR(160) NOT NULL,
  `area` VARCHAR(80) NOT NULL,
  `short_description` VARCHAR(280) NOT NULL,
  `description` TEXT NOT NULL,
  `timings` VARCHAR(120) NOT NULL,
  `entry_fee` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `fee_note` VARCHAR(120) DEFAULT '',
  `contact_phone` VARCHAR(40) DEFAULT '',
  `contact_email` VARCHAR(140) DEFAULT '',
  `best_season` VARCHAR(80) DEFAULT 'Oct - Mar',
  `latitude` DECIMAL(10,7) NOT NULL,
  `longitude` DECIMAL(10,7) NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  `review_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_popular` TINYINT(1) NOT NULL DEFAULT 0,
  `highlights` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_places_category` (`category`),
  INDEX `idx_places_area` (`area`),
  INDEX `idx_places_featured` (`is_featured`),
  INDEX `idx_places_rating` (`rating`)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. Local Tourism Businesses
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `businesses` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(180) NOT NULL UNIQUE,
  `category` ENUM(
    'Hotels & Resorts',
    'Restaurants & Cafes',
    'Travel Agencies',
    'Local Tour Guides',
    'Transportation Services',
    'Handicraft & Souvenir Shops'
  ) NOT NULL,
  `subcategory` VARCHAR(80) DEFAULT '',
  `location` VARCHAR(160) NOT NULL,
  `area` VARCHAR(80) NOT NULL,
  `short_description` VARCHAR(280) NOT NULL,
  `description` TEXT NOT NULL,
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `price_unit` VARCHAR(40) NOT NULL DEFAULT 'per visit',
  `opening_hours` VARCHAR(120) NOT NULL DEFAULT '9:00 AM - 9:00 PM',
  `contact_phone` VARCHAR(40) NOT NULL,
  `contact_email` VARCHAR(140) NOT NULL,
  `website` VARCHAR(200) DEFAULT '',
  `latitude` DECIMAL(10,7) NOT NULL,
  `longitude` DECIMAL(10,7) NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  `review_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_popular` TINYINT(1) NOT NULL DEFAULT 0,
  `services_json` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_biz_category` (`category`),
  INDEX `idx_biz_area` (`area`),
  INDEX `idx_biz_price` (`price`),
  INDEX `idx_biz_rating` (`rating`)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. Online Bookings
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `booking_ref` VARCHAR(24) NOT NULL UNIQUE,
  `user_id` INT UNSIGNED NOT NULL,
  `business_id` INT UNSIGNED DEFAULT NULL,
  `place_id` INT UNSIGNED DEFAULT NULL,
  `item_type` ENUM('business', 'place') NOT NULL DEFAULT 'business',
  `item_name` VARCHAR(160) NOT NULL,
  `booking_date` DATE NOT NULL,
  `booking_time` VARCHAR(20) NOT NULL,
  `visitors` INT UNSIGNED NOT NULL DEFAULT 1,
  `nights_or_units` INT UNSIGNED NOT NULL DEFAULT 1,
  `unit_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `subtotal` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `tax_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `guest_name` VARCHAR(120) NOT NULL,
  `guest_email` VARCHAR(160) NOT NULL,
  `guest_phone` VARCHAR(30) NOT NULL,
  `special_requests` TEXT DEFAULT NULL,
  `status` ENUM('Confirmed', 'Pending', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_bookings_business` FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_bookings_place` FOREIGN KEY (`place_id`) REFERENCES `places`(`id`) ON DELETE SET NULL,
  INDEX `idx_bookings_user` (`user_id`),
  INDEX `idx_bookings_status` (`status`),
  INDEX `idx_bookings_date` (`booking_date`)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. Reviews & Ratings
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `target_type` ENUM('place', 'business') NOT NULL,
  `target_id` INT UNSIGNED NOT NULL,
  `target_name` VARCHAR(160) NOT NULL,
  `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `title` VARCHAR(160) DEFAULT '',
  `comment` TEXT NOT NULL,
  `status` ENUM('published', 'hidden') NOT NULL DEFAULT 'published',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_reviews_target` (`target_type`, `target_id`),
  INDEX `idx_reviews_user` (`user_id`)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. Contact Messages
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) DEFAULT '',
  `subject` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('new', 'read', 'replied') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
