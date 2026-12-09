import { Router } from 'express';
import { createReview, listServiceReviews } from '../controllers/reviewController.js';
import { authenticate } from '../middleware/authenticate.js';
const r=Router(); r.get('/service/:serviceId',listServiceReviews); r.post('/',authenticate,createReview); export default r;
