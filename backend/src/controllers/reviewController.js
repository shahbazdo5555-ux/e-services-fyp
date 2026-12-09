import {pool} from '../config/database.js';import {ok,fail} from '../utils/response.js';
export async function createReview(req,res,next){try{const {booking_id,rating,comment}=req.body;if(!booking_id||!Number.isInteger(Number(rating))||rating<1||rating>5)return fail(res,'Booking and rating from 1 to 5 are required');
 const [b]=await pool.execute('SELECT b.booking_id,b.service_id,b.status,c.user_id FROM bookings b JOIN customers c ON c.customer_id=b.customer_id WHERE b.booking_id=?',[booking_id]);
 if(!b.length||b[0].user_id!==req.user.user_id)return fail(res,'Booking not found',404);if(b[0].status!=='Completed')return fail(res,'Only completed bookings can be reviewed',409);
 const [old]=await pool.execute('SELECT review_id FROM reviews WHERE booking_id=?',[booking_id]);if(old.length)return fail(res,'This booking already has a review',409);
 const [r]=await pool.execute('INSERT INTO reviews(booking_id,customer_id,rating,comment) VALUES(?,?,?,?)',[booking_id,req.user.user_id,rating,comment||'']);ok(res,{review_id:r.insertId},'Review submitted',201);
 }catch(e){next(e);}}
export async function listServiceReviews(req,res,next){try{const [rows]=await pool.execute('SELECT r.rating,r.comment,u.name AS customer_name FROM reviews r JOIN bookings b ON b.booking_id=r.booking_id JOIN users u ON u.user_id=r.customer_id WHERE b.service_id=? ORDER BY r.review_id DESC',[req.params.serviceId]);ok(res,rows);}catch(e){next(e);}}
