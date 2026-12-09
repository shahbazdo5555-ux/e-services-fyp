# E-Services — Full-stack FYP implementation

This project is a React/Vite frontend + Express backend + MySQL 8 application starter, based on the supplied E-Services FYP documentation.

## Scope implemented in this package
- Public homepage and service browsing
- Customer/provider registration and login with validation and password visibility; provider skills and city captured at signup (admin registration is not public)
- JWT authentication and role-based backend authorization
- Admin dashboard for provider approvals, customer account controls, service visibility, bookings and complaints
- Service/category browsing; provider service create, edit, deactivate and image upload
- Booking creation with customer phone and full service address; assigned providers see these details on incoming bookings, while customers see the provider city
- Provider city can be added or updated from the provider dashboard; only the city is public, not the provider street/house address
- Customer phone and address are shown only to the provider assigned to that booking (and administrators); customers see the provider city
- Reviews, complaints and notifications
- MySQL schema for the documented core entities, including `chat_messages` and `user_interactions` for future AI work
- Chatbot/AI frontend, routes and integrations are intentionally NOT implemented

## Important scope note
The approved ERD shows the core entities: `users`, `customers`, `service_providers`, `administrators`, `service_categories`, `services`, `bookings`, `reviews`, `complaints`, `notifications`, `chat_messages`, and `user_interactions`. Wallet, payment gateway, newsletter, separate address, and service-image tables are not added because they are not established as core ERD entities in the supplied documentation. Real bank payment processing was excluded in the proposal.

This is an enhanced FYP implementation. It still needs to be installed and exercised against your own MySQL server before it can be called fully tested. Real payment processing and an AI chatbot are not included.

## Requirements
- Node.js LTS
- MySQL 8.x

## 1. Database
Create a database, then import `backend/database/schema.sql` in MySQL Workbench.

```sql
CREATE DATABASE eservices CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Existing database upgrade (important)
If you already have the `eservices` database and tables, do NOT import the full schema again. Run this one-time migration in MySQL Workbench:

```sql
USE eservices;
ALTER TABLE services ADD COLUMN image_url VARCHAR(500) NULL AFTER duration;
```

The same SQL is saved in `backend/database/migrations/001_service_images.sql` and explained in `backend/database/UPGRADE_EXISTING_DATABASE.md`. Skip this step for a brand-new database created from the updated `schema.sql`.

## 2. Backend setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and a long random JWT_SECRET
npm install
npm run seed:admin
npm run dev
```

The admin seeder reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env`. It hashes the password with bcrypt and creates the admin account. It does not expose a public admin-registration endpoint.

Backend default URL: `http://localhost:5000`
Health check: `GET http://localhost:5000/api/health`

## 3. Frontend setup
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend default URL: `http://localhost:5173`

## 4. Roles
- Public signup supports `customer` and `provider` only.
- Provider accounts start with `pending` approval and cannot publish services until approved.
- Admin is created only through the seeder.
- Backend endpoints enforce roles; hiding dashboard links in the frontend is not considered security.

## 5. Main API routes
- `/api/auth`: register, login, me, logout
- `/api/categories`: public category list
- `/api/services`: public browse/detail; provider CRUD, own-service listing and compressed image upload
- `/api/bookings`: customer create/list; provider list/status updates
- `/api/reviews`: completed-booking review creation and public service reviews
- `/api/complaints`: customer complaint submission and admin management
- `/api/notifications`: authenticated user notifications
- `/api/admin`: dashboard, user/provider/service/booking/complaint management and provider approval

All API responses use `{ success, message, data }` where applicable.

## 6. Booking states
The documented states are:
`Pending`, `Accepted`, `Another Time Proposed`, `Rejected`, `Cancelled`, `Completed`.

The API permits provider decisions and customer cancellation, with basic transition checks. Review creation is limited to completed bookings.

## 7. Testing checklist
1. Start MySQL and import schema.
2. Start backend and confirm `/api/health`.
3. Run admin seeder.
4. Register a customer and provider.
5. Login as admin and approve the provider.
6. Login as provider, save a city in the provider dashboard, add a service with an image, edit it, replace its image and deactivate it.
7. Confirm an active service from an approved provider appears on Home and Browse Services.
8. Login as customer and create a booking with phone number and full service address; verify the provider sees the customer phone/address and the customer sees the provider city.
9. Login as provider and accept/reject/complete the booking.
10. Login as customer and submit a review for the completed booking.
11. In admin dashboard, verify provider approvals, customer suspension/activation, service publishing and complaint management.
12. Verify unauthorized roles receive `403` and images are stored as resized WebP files.

Automated integration tests are not included. Source syntax checks were run during packaging; a full Vite production build and live MySQL/API workflow could not be run in this environment. Complete the checklist on your computer before academic submission.

## 8. SEO
Public pages include title and description metadata. Since this is a Vite SPA, production SEO for dynamically generated service detail pages may require prerendering or SSR. Private account/dashboard routes are marked `noindex`.

## 9. Security reminders
- Change all secrets before deployment.
- Use HTTPS in production.
- Set `CLIENT_ORIGIN` to your exact frontend origin.
- Keep `.env` out of Git.
- Configure a production email provider before enabling password reset flows (not implemented in this package).
- Review upload limits and storage before production deployment.
