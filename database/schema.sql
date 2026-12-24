-- ============================================================================
-- Muhammad Umar — QA Tester | Software Quality Assurance
-- Hostinger MySQL / MariaDB Production Schema
-- Compatible with MySQL 8.0+ and MariaDB 10.6+ (UTF8MB4 / InnoDB)
-- Safe to run multiple times (idempotent: uses CREATE TABLE IF NOT EXISTS)
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- 1. Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
  id VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Site Settings (single row, id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id TINYINT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  title VARCHAR(255) NOT NULL,
  role_label VARCHAR(100) NOT NULL DEFAULT 'QA TESTER',
  hero_headline VARCHAR(500) NOT NULL,
  hero_subtitle TEXT NOT NULL,
  email VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(60) NOT NULL DEFAULT '',
  location VARCHAR(150) NOT NULL DEFAULT '',
  fiverr_url VARCHAR(500) NOT NULL DEFAULT '',
  linkedin_url VARCHAR(500) NOT NULL DEFAULT '',
  github_url VARCHAR(500) NOT NULL DEFAULT '',
  completed_projects INT NOT NULL DEFAULT 0,
  satisfied_clients INT NOT NULL DEFAULT 0,
  years_experience INT NOT NULL DEFAULT 0,
  countries_served INT NOT NULL DEFAULT 0,
  seo_title VARCHAR(255) NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL,
  availability_status VARCHAR(150) NOT NULL DEFAULT 'Open to QA Opportunities',
  portrait_url VARCHAR(1000) NOT NULL DEFAULT '',
  hero_3d_enabled TINYINT(1) NOT NULL DEFAULT 1,
  constellation_enabled TINYINT(1) NOT NULL DEFAULT 0,
  architecture_viz_enabled TINYINT(1) NOT NULL DEFAULT 0,
  ai_viz_enabled TINYINT(1) NOT NULL DEFAULT 0,
  particle_density VARCHAR(20) NOT NULL DEFAULT 'medium',
  site_url VARCHAR(500) NOT NULL DEFAULT '',
  google_search_console VARCHAR(255) NOT NULL DEFAULT '',
  default_og_image VARCHAR(1000) NOT NULL DEFAULT '',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. About Content (single row, id = 1)
CREATE TABLE IF NOT EXISTS about_content (
  id TINYINT UNSIGNED NOT NULL,
  intro TEXT NOT NULL,
  bio LONGTEXT NOT NULL,
  highlights_json LONGTEXT NOT NULL,
  resume_url VARCHAR(1000) NOT NULL DEFAULT '',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. QA Services
CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(100) NOT NULL,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(80) NOT NULL DEFAULT 'CheckSquare',
  technologies_json LONGTEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 1,
  published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_services_slug (slug),
  KEY idx_services_published_order (published, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. QA Skills
CREATE TABLE IF NOT EXISTS skills (
  id VARCHAR(100) NOT NULL,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  level INT NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_skills_category_order (category, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. QA Tools
CREATE TABLE IF NOT EXISTS tools (
  id VARCHAR(100) NOT NULL,
  name VARCHAR(150) NOT NULL,
  role VARCHAR(255) NOT NULL DEFAULT '',
  icon VARCHAR(80) NOT NULL DEFAULT 'Wrench',
  display_order INT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_tools_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. QA Practice Projects
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  category VARCHAR(120) NOT NULL DEFAULT 'QA Practice',
  client_type VARCHAR(150) NOT NULL DEFAULT 'QA Practice Project',
  description TEXT NOT NULL,
  technologies_json LONGTEXT NOT NULL,
  main_image VARCHAR(1000) NOT NULL DEFAULT '',
  gallery_json LONGTEXT NOT NULL,
  features_json LONGTEXT NOT NULL,
  challenge TEXT NOT NULL,
  solution TEXT NOT NULL,
  results TEXT NOT NULL,
  demo_url VARCHAR(1000) NOT NULL DEFAULT '',
  github_url VARCHAR(1000) NOT NULL DEFAULT '',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  display_order INT NOT NULL DEFAULT 1,
  published TINYINT(1) NOT NULL DEFAULT 1,
  device_type VARCHAR(20) NOT NULL DEFAULT 'laptop',
  showcase_3d TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_published_order (published, display_order),
  KEY idx_projects_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. References / Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id VARCHAR(100) NOT NULL,
  client_name VARCHAR(150) NOT NULL,
  position VARCHAR(150) NOT NULL DEFAULT '',
  company VARCHAR(150) NOT NULL DEFAULT '',
  testimonial TEXT NOT NULL,
  avatar VARCHAR(1000) NOT NULL DEFAULT '',
  rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
  platform VARCHAR(100) NOT NULL DEFAULT 'Direct Reference',
  published TINYINT(1) NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_testimonials_published_order (published, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Contact Inquiries / Messages
CREATE TABLE IF NOT EXISTS inquiries (
  id VARCHAR(100) NOT NULL,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  company VARCHAR(150) NOT NULL DEFAULT '',
  project_type VARCHAR(150) NOT NULL DEFAULT 'Functional Testing',
  budget VARCHAR(150) NOT NULL DEFAULT 'Discussion / Opportunity',
  timeline VARCHAR(150) NOT NULL DEFAULT '',
  message LONGTEXT NOT NULL,
  status ENUM('New', 'Contacted', 'In Progress', 'Completed', 'Archived') NOT NULL DEFAULT 'New',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_inquiries_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
