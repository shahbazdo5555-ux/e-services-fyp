import { Router } from 'express';
import { createComplaint, listComplaints, updateComplaint } from '../controllers/complaintController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
const r=Router(); r.use(authenticate); r.post('/',authorize('customer'),createComplaint); r.get('/',authorize('admin'),listComplaints); r.patch('/:id',authorize('admin'),updateComplaint); export default r;
