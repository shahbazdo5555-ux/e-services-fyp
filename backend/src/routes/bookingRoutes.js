import { Router } from 'express';
import { createBooking, listBookings, updateBookingStatus } from '../controllers/bookingController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
const r=Router(); r.use(authenticate);
r.post('/',authorize('customer'),createBooking);
r.get('/',listBookings);
r.patch('/:id/status',updateBookingStatus);
export default r;
