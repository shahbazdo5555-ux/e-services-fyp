# Database relationships

The schema follows the documented core ERD entities and their intended associations:

- `users` is the shared account table. `customers`, `service_providers`, and `administrators` each reference `users.user_id` with a unique FK.
- `service_providers.approved_by` references `administrators.administrator_id`.
- `services.provider_id` references `service_providers.provider_id`; `services.category_id` references `service_categories.category_id`.
- `bookings.customer_id`, `provider_id`, and `service_id` reference the customer, provider and service involved in the request.
- `reviews.booking_id` is unique, implementing at most one review per booking. `reviews.customer_id` references `users.user_id`, as described in the documentation.
- `complaints.booking_id` references the booking concerned.
- `notifications.user_id` references the recipient user; booking_id is optional.
- `chat_messages.user_id` references the user and is reserved for later chatbot work.
- `user_interactions.user_id` and `service_id` reference the user and service involved in an interaction.

The original diagrams express a user/provider one-to-one-or-less association and a booking/review one-to-one-or-less association. The role subtype tables use unique user_id foreign keys; review.booking_id is unique. Some implementation details (such as notification.booking_id) are supportive and nullable, and should be compared with the original ERD before final academic submission.
