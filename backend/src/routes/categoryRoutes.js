import { Router } from 'express';
import { listCategories } from '../controllers/categoryController.js';
const r=Router(); r.get('/',listCategories); export default r;
