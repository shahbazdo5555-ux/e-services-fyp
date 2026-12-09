# API outline

All endpoints are prefixed with `/api`. Authentication uses an HttpOnly JWT cookie; the middleware also accepts a Bearer token.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Customer/provider registration |
| POST | /auth/login | Public | Login |
| POST | /auth/logout | Authenticated | Clear session cookie |
| GET | /auth/me | Authenticated | Current account |
| GET | /categories | Public | List categories |
| GET | /services | Public | Browse/filter services |
| GET | /services/:id | Public | Service detail |
| POST/PUT/DELETE | /services | Approved provider | Manage own services |
| POST | /bookings | Customer | Create booking |
| GET | /bookings | Authenticated | Role-filtered booking list |
| PATCH | /bookings/:id/status | Customer/provider/admin rules | Booking status update |
| POST | /reviews | Customer | Review completed booking |
| GET | /reviews/service/:serviceId | Public | Service reviews |
| POST | /complaints | Customer | Submit complaint |
| GET/PATCH | /complaints | Admin | Manage complaints |
| GET | /notifications | Authenticated | List own notifications |
| PATCH | /notifications/:id/read | Authenticated | Mark own notification read |
| GET | /admin/dashboard | Admin | Dashboard counts |
| GET | /admin/users | Admin | List users |
| GET | /admin/providers | Admin | List providers |
| PATCH | /admin/providers/:id/approval | Admin | Approve/reject provider |

Chatbot endpoints are intentionally absent in this development phase.
