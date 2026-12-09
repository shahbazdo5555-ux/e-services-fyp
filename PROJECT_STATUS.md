# Project status — enhanced package

Implemented in this revision:
- Provider signup captures skills and city; providers can update their city from the provider dashboard. New provider accounts require admin approval.
- Customers enter a contact phone and full service address when booking. The assigned provider sees these details on the incoming booking; customers see the provider city on service listings, service details and booking history. The provider street/house address is not requested or displayed.
- Booking contact visibility is limited by the existing role-filtered booking API: customers see only their own bookings and providers see only bookings assigned to them.
- Provider dashboard lists incoming bookings and owned services; providers can add, edit, deactivate and upload/replace service pictures.
- Uploaded JPG/PNG/WebP images (up to 8 MB) are resized and converted to WebP by Sharp before public serving.
- Public home page and service directory use uploaded service images when available and show active services from approved providers.
- Customer dashboard lists bookings, supports cancellation of pending requests and review submission for completed bookings.
- Admin dashboard manages provider approval, customer account status, service visibility, bookings and complaints.
- Sign-in/sign-up includes client-side validation and show/hide password control; backend validates password and phone fields too.
- Vite React plugin pinned to the Vite 6-compatible 4.x line.

For an existing database, run `backend/database/migrations/001_service_images.sql` only if `services.image_url` is missing. The booking phone/address and provider city additions reuse existing columns (`users.phone`, `bookings.location`, `service_providers.area`) and require no new database migration.

Validation performed in packaging environment:
- All backend JavaScript files passed `node --check`.
- All frontend JSX files passed TypeScript JSX transpile/parse checks.
- `npm install` did not finish before the environment timeout, so a production Vite build, package install, and live MySQL/API end-to-end tests were NOT completed here. Run the README test checklist locally.

Known limitations / future work: password reset/email verification, broader provider profile editing after signup (city editing is implemented), complaint submission from customer UI, advanced availability calendars, pagination UI, automated integration tests, deployment and payment integration. No real payments or chatbot are implemented.
