import {pool} from '../config/database.js'; import {ok,fail} from '../utils/response.js';
async function notify(conn,userId,message){await conn.execute('INSERT INTO notifications(user_id,message,created_at,is_read) VALUES(?,?,NOW(),0)',[userId,message]);}
export async function createBooking(req,res,next){const conn=await pool.getConnection();try{
 const {service_id,location,description,date,time,phone}=req.body;
 const cleanPhone=String(phone||req.user.phone||'').trim();
 if(!service_id||!String(location||'').trim()||!date||!time)return fail(res,'Service, full address, date and time are required');
 if(!/^[+0-9()\-\s]{7,20}$/.test(cleanPhone))return fail(res,'Please enter a valid contact phone number');
 if(new Date(`${date}T${time}`)<=new Date())return fail(res,'Booking date and time must be in the future');
 await conn.beginTransaction();
 await conn.execute('UPDATE users SET phone=? WHERE user_id=?',[cleanPhone,req.user.user_id]);
 const [s]=await conn.execute('SELECT s.service_id,s.provider_id FROM services s JOIN service_providers p ON p.provider_id=s.provider_id WHERE s.service_id=? AND s.is_active=1 AND p.approval_status="approved"',[service_id]);
 if(!s.length){await conn.rollback();return fail(res,'Service is unavailable',404);}
 const [r]=await conn.execute('INSERT INTO bookings(customer_id,provider_id,service_id,location,description,date,time,status) SELECT c.customer_id,?,?,?, ?,?,?, "Pending" FROM customers c WHERE c.user_id=?',[s[0].provider_id,service_id,location,description||'',date,time,req.user.user_id]);
 if(!r.affectedRows){await conn.rollback();return fail(res,'Customer profile not found',400);}
 await notify(conn,(await conn.execute('SELECT user_id FROM service_providers WHERE provider_id=?',[s[0].provider_id]))[0][0].user_id,'You have received a new booking request');
 await conn.commit();ok(res,{booking_id:r.insertId},'Booking request created',201);
 }catch(e){await conn.rollback();next(e);}finally{conn.release();}}
export async function listBookings(req,res,next){try{
 let sql='SELECT b.*,s.title AS service_title,cu.name AS customer_name,cu.phone AS customer_phone,p.area AS provider_city,pu.name AS provider_name FROM bookings b JOIN services s ON s.service_id=b.service_id JOIN customers c ON c.customer_id=b.customer_id JOIN users cu ON cu.user_id=c.user_id JOIN service_providers p ON p.provider_id=b.provider_id JOIN users pu ON pu.user_id=p.user_id';
 let params=[];
 if(req.user.role==='customer'){sql+=' WHERE c.user_id=?';params.push(req.user.user_id);}
 else if(req.user.role==='provider'){sql+=' WHERE p.user_id=?';params.push(req.user.user_id);}
 else if(req.user.role!=='admin')return fail(res,'Forbidden',403);
 sql+=' ORDER BY b.booking_id DESC';const [rows]=await pool.execute(sql,params);ok(res,rows);
 }catch(e){next(e);}}
export async function updateBookingStatus(req,res,next){const conn=await pool.getConnection();try{
 const {status}=req.body;const allowed=['Accepted','Rejected','Another Time Proposed','Cancelled','Completed'];
 if(!allowed.includes(status))return fail(res,'Invalid booking status');
 const [rows]=await conn.execute('SELECT b.*,c.user_id AS customer_user,p.user_id AS provider_user FROM bookings b JOIN customers c ON c.customer_id=b.customer_id JOIN service_providers p ON p.provider_id=b.provider_id WHERE b.booking_id=?',[req.params.id]);
 if(!rows.length)return fail(res,'Booking not found',404);const b=rows[0];
 const isCustomer=req.user.role==='customer'&&b.customer_user===req.user.user_id;
 const isProvider=req.user.role==='provider'&&b.provider_user===req.user.user_id;
 if(!isCustomer&&!isProvider&&req.user.role!=='admin')return fail(res,'Forbidden',403);
 if(status==='Cancelled'&&!isCustomer)return fail(res,'Only the customer can cancel',403);
 if(['Accepted','Rejected','Another Time Proposed','Completed'].includes(status)&&!isProvider&&!((status==='Completed')&&req.user.role==='admin'))return fail(res,'Provider action required',403);
 if(['Rejected','Cancelled','Completed'].includes(b.status))return fail(res,'This booking is already in a terminal state',409);
 await conn.beginTransaction();
 await conn.execute('UPDATE bookings SET status=? WHERE booking_id=?',[status,req.params.id]);
 await conn.execute('INSERT INTO notifications(user_id,message,created_at,is_read) VALUES(?,?,NOW(),0)',[isCustomer?b.provider_user:b.customer_user,`Booking #${b.booking_id} status changed to ${status}`]);
 await conn.commit();ok(res,null,'Booking status updated');
 }catch(e){await conn.rollback();next(e);}finally{conn.release();}}
