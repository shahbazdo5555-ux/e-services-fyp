import { Router } from 'express';
import { register, login, me, logout, updateProviderCity } from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';
const r=Router();
r.post('/register',register); r.post('/login',login); r.get('/me',authenticate,me); r.patch('/provider-city',authenticate,updateProviderCity); r.post('/logout',logout);
export default r;
