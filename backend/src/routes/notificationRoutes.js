import { Router } from 'express';
import { listNotifications, markRead } from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authenticate.js';
const r=Router(); r.use(authenticate); r.get('/',listNotifications); r.patch('/:id/read',markRead); export default r;
