# Upgrade an existing E-Services database

If you already have the `eservices` database and tables, run this one-time migration in MySQL Workbench:

```sql
USE eservices;
ALTER TABLE services ADD COLUMN image_url VARCHAR(500) NULL AFTER duration;
```

Do not run the ALTER statement more than once. A fresh installation gets this column from `schema.sql`.

The backend creates an `uploads/` folder automatically. Uploaded service images are resized and converted to WebP using Sharp before they are served from `/uploads`.
