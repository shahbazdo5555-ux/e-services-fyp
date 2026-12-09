import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';
import { ok, fail } from '../utils/response.js';
const roles = ['customer','provider'];
function issueToken(user,res){
 const token=jwt.sign({userId:user.user_id,role:user.role},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'1d'});
 res.cookie('accessToken',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:86400000});
 return token;
}
export async function register(req,res,next){
 try{
  const {name,email,phone,password,role,skills,area}=req.body;
  if(!name||!email||!password||!roles.includes(role)) return fail(res,'Name, email, password and a valid customer/provider role are required');
  if(password.length<8 || password.length>72 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return fail(res,'Password must be 8-72 characters and include letters and numbers');
  if(phone && !/^[+0-9()\-\s]{7,20}$/.test(phone)) return fail(res,'Please provide a valid phone number');
  if(role==='provider' && !String(area||'').trim()) return fail(res,'Please enter your city as a service provider');
  const [exists]=await pool.execute('SELECT user_id FROM users WHERE email=?',[email.toLowerCase().trim()]);
  if(exists.length) return fail(res,'Email is already registered',409);
  const hash=await bcrypt.hash(password,12);
  const conn=await pool.getConnection();
  try{
   await conn.beginTransaction();
   const [u]=await conn.execute('INSERT INTO users(name,email,password,phone,account_status) VALUES(?,?,?,?,?)',[name.trim(),email.toLowerCase().trim(),hash,phone||null,'active']);
   if(role==='customer') await conn.execute('INSERT INTO customers(user_id,default_address,preferred_location) VALUES(?,?,?)',[u.insertId,null,null]);
   else await conn.execute("INSERT INTO service_providers(user_id,skills,area,availability,approval_status,status_reason,approved_by) VALUES(?,?,?,?,?,?,?)",[u.insertId,String(skills||'').trim(),String(area||'').trim(),1,'pending',null,null]);
   await conn.commit();
   const user={user_id:u.insertId,name,email:email.toLowerCase().trim(),phone,role};
   issueToken(user,res); return ok(res,{user},'Account created',201);
  }catch(e){await conn.rollback();throw e;}finally{conn.release();}
 }catch(e){next(e);}
}
export async function login(req,res,next){
 try{
  const {email,password}=req.body;
  const [rows]=await pool.execute('SELECT u.*, CASE WHEN c.user_id IS NOT NULL THEN "customer" WHEN p.user_id IS NOT NULL THEN "provider" WHEN a.user_id IS NOT NULL THEN "admin" END AS role FROM users u LEFT JOIN customers c ON c.user_id=u.user_id LEFT JOIN service_providers p ON p.user_id=u.user_id LEFT JOIN administrators a ON a.user_id=u.user_id WHERE u.email=?',[String(email||'').toLowerCase().trim()]);
  if(!rows.length||!(await bcrypt.compare(password||'',rows[0].password))) return fail(res,'Invalid email or password',401);
  const u=rows[0]; if(u.account_status!=='active') return fail(res,'Account is not active',403);
  const user={user_id:u.user_id,name:u.name,email:u.email,phone:u.phone,role:u.role};
  issueToken(user,res); return ok(res,{user},'Login successful');
 }catch(e){next(e);}
}
export async function me(req,res){ 
 const [rows]=await pool.execute('SELECT p.approval_status,p.area FROM service_providers p WHERE p.user_id=?',[req.user.user_id]);
 ok(res,{user:req.user,providerApproval:rows[0]?.approval_status||null,providerCity:rows[0]?.area||''});
}
export async function updateProviderCity(req,res,next){
 try{
  if(req.user.role!=='provider') return fail(res,'Provider account required',403);
  const city=String(req.body.city||'').trim();
  if(!city||city.length>100) return fail(res,'Please enter a city name (maximum 100 characters)');
  const [r]=await pool.execute('UPDATE service_providers SET area=? WHERE user_id=?',[city,req.user.user_id]);
  if(!r.affectedRows) return fail(res,'Provider profile not found',404);
  ok(res,{city},'Provider city updated');
 }catch(e){next(e);}
}
export function logout(req,res){res.clearCookie('accessToken',{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'});ok(res,null,'Logged out');}
