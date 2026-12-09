USE eservices;
ALTER TABLE services ADD COLUMN image_url VARCHAR(500) NULL AFTER duration;
