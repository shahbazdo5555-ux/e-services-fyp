import { Router } from 'express';
import {dashboard,listUsers,listProviders,listServicesAdmin,listComplaints,updateComplaint,approveProvider,setUserStatus,setServiceStatus} from '../controllers/adminController.js';
import {authenticate} from '../middleware/authenticate.js';import {authorize} from '../middleware/authorize.js';
const r=Router();r.use(authenticate,authorize('admin'));r.get('/dashboard',dashboard);r.get('/users',listUsers);r.get('/providers',listProviders);r.get('/services',listServicesAdmin);r.get('/complaints',listComplaints);r.patch('/complaints/:id',updateComplaint);r.patch('/users/:id/status',setUserStatus);r.patch('/services/:id/status',setServiceStatus);r.patch('/providers/:id/approval',approveProvider);export default r;
