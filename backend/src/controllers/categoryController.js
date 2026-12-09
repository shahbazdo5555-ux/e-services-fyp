import {pool} from '../config/database.js'; import {ok} from '../utils/response.js';
export async function listCategories(req,res,next){try{const [rows]=await pool.execute('SELECT category_id,name,description FROM service_categories ORDER BY name');ok(res,rows);}catch(e){next(e);}}
