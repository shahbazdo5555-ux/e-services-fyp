CREATE DATABASE IF NOT EXISTS eservices CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eservices;

CREATE TABLE users (
 user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 password VARCHAR(255) NOT NULL,
 phone VARCHAR(30) NULL,
 account_status ENUM('active','suspended','disabled') NOT NULL DEFAULT 'active',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE customers (
 customer_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 default_address VARCHAR(255) NULL,
 preferred_location VARCHAR(150) NULL,
 CONSTRAINT fk_customers_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE administrators (
 administrator_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 admin_level VARCHAR(50) NOT NULL DEFAULT 'admin',
 permissions TEXT NULL,
 CONSTRAINT fk_admin_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE service_providers (
 provider_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 skills TEXT NULL,
 area VARCHAR(150) NULL,
 availability TINYINT(1) NOT NULL DEFAULT 1,
 approval_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
 status_reason VARCHAR(500) NULL,
 approved_by BIGINT UNSIGNED NULL,
 CONSTRAINT fk_provider_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT fk_provider_admin FOREIGN KEY(approved_by) REFERENCES administrators(administrator_id) ON DELETE SET NULL ON UPDATE CASCADE,
 INDEX idx_provider_approval(approval_status)
) ENGINE=InnoDB;

CREATE TABLE service_categories (
 category_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(120) NOT NULL UNIQUE,
 description TEXT NULL
) ENGINE=InnoDB;

CREATE TABLE services (
 service_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 provider_id BIGINT UNSIGNED NOT NULL,
 category_id BIGINT UNSIGNED NOT NULL,
 title VARCHAR(180) NOT NULL,
 description TEXT NOT NULL,
 price DECIMAL(10,2) NOT NULL,
 duration INT UNSIGNED NOT NULL COMMENT 'Duration in minutes',
 image_url VARCHAR(500) NULL,
 is_active TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_service_provider FOREIGN KEY(provider_id) REFERENCES service_providers(provider_id) ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT fk_service_category FOREIGN KEY(category_id) REFERENCES service_categories(category_id) ON DELETE RESTRICT ON UPDATE CASCADE,
 INDEX idx_service_category(category_id),
 INDEX idx_service_active(is_active),
 CHECK(price >= 0),
 CHECK(duration > 0)
) ENGINE=InnoDB;

CREATE TABLE bookings (
 booking_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 customer_id BIGINT UNSIGNED NOT NULL,
 provider_id BIGINT UNSIGNED NOT NULL,
 service_id BIGINT UNSIGNED NOT NULL,
 location VARCHAR(255) NOT NULL,
 description TEXT NULL,
 date DATE NOT NULL,
 time TIME NOT NULL,
 status ENUM('Pending','Accepted','Another Time Proposed','Rejected','Cancelled','Completed') NOT NULL DEFAULT 'Pending',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_booking_customer FOREIGN KEY(customer_id) REFERENCES customers(customer_id) ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT fk_booking_provider FOREIGN KEY(provider_id) REFERENCES service_providers(provider_id) ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT fk_booking_service FOREIGN KEY(service_id) REFERENCES services(service_id) ON DELETE RESTRICT ON UPDATE CASCADE,
 INDEX idx_booking_customer(customer_id),
 INDEX idx_booking_provider(provider_id),
 INDEX idx_booking_status(status),
 INDEX idx_booking_datetime(date,time)
) ENGINE=InnoDB;

CREATE TABLE reviews (
 review_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 booking_id BIGINT UNSIGNED NOT NULL UNIQUE,
 customer_id BIGINT UNSIGNED NOT NULL,
 rating TINYINT UNSIGNED NOT NULL,
 comment TEXT NULL,
 CONSTRAINT fk_review_booking FOREIGN KEY(booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT fk_review_customer FOREIGN KEY(customer_id) REFERENCES users(user_id) ON DELETE RESTRICT ON UPDATE CASCADE,
 CHECK(rating BETWEEN 1 AND 5),
 INDEX idx_review_customer(customer_id)
) ENGINE=InnoDB;

CREATE TABLE complaints (
 complaint_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 booking_id BIGINT UNSIGNED NOT NULL,
 message TEXT NOT NULL,
 status ENUM('Open','In Progress','Resolved','Rejected') NOT NULL DEFAULT 'Open',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_complaint_booking FOREIGN KEY(booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
 INDEX idx_complaint_status(status)
) ENGINE=InnoDB;

CREATE TABLE notifications (
 notification_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 booking_id BIGINT UNSIGNED NULL,
 message VARCHAR(500) NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 is_read TINYINT(1) NOT NULL DEFAULT 0,
 CONSTRAINT fk_notification_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT fk_notification_booking FOREIGN KEY(booking_id) REFERENCES bookings(booking_id) ON DELETE SET NULL ON UPDATE CASCADE,
 INDEX idx_notification_user_read(user_id,is_read)
) ENGINE=InnoDB;

CREATE TABLE chat_messages (
 chat_message_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 message TEXT NOT NULL,
 bot_response TEXT NULL,
 intent VARCHAR(120) NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_chat_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
 INDEX idx_chat_user_created(user_id,created_at)
) ENGINE=InnoDB COMMENT='Reserved for future chatbot integration; no chatbot API in current phase';

CREATE TABLE user_interactions (
 interaction_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 service_id BIGINT UNSIGNED NOT NULL,
 action VARCHAR(80) NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_interaction_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT fk_interaction_service FOREIGN KEY(service_id) REFERENCES services(service_id) ON DELETE CASCADE ON UPDATE CASCADE,
 INDEX idx_interaction_user_action(user_id,action),
 INDEX idx_interaction_service(service_id)
) ENGINE=InnoDB COMMENT='Reserved for future recommendation model; stores user-service activity';

INSERT INTO service_categories(name,description) VALUES
('Home Maintenance','Home repair and maintenance services'),
('Cleaning','Home and office cleaning services'),
('Appliance Repair','Repair and maintenance of household appliances'),
('Car and Bike Care','Vehicle maintenance and repair'),
('Tailoring','Clothing alteration and stitching'),
('Beauty and Personal Care','Personal grooming services'),
('Moving and Delivery','Moving and local delivery assistance'),
('Computer and Mobile Support','Computer and mobile device support');
