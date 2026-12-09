import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {pool} from '../src/config/database.js';
const {ADMIN_NAME,ADMIN_EMAIL,ADMIN_PASSWORD}=process.env;
if(!ADMIN_NAME||!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.length<12){console.error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) in .env');process.exit(1);}
try{
 const [existing]=await pool.execute('SELECT user_id FROM users WHERE email=?',[ADMIN_EMAIL.toLowerCase()]);
 if(existing.length){const [a]=await pool.execute('SELECT administrator_id FROM administrators WHERE user_id=?',[existing[0].user_id]);if(a.length){console.log('Admin already exists');process.exit(0);}throw new Error('Email already belongs to a non-admin account');}
 const hash=await bcrypt.hash(ADMIN_PASSWORD,12);const c=await pool.getConnection();
 try{await c.beginTransaction();const [u]=await c.execute('INSERT INTO users(name,email,password,account_status) VALUES(?,?,?,?)',[ADMIN_NAME,ADMIN_EMAIL.toLowerCase(),hash,'active']);await c.execute('INSERT INTO administrators(user_id,admin_level,permissions) VALUES(?,?,?)',[u.insertId,'superadmin','all']);await c.commit();console.log('Admin created:',ADMIN_EMAIL);}catch(e){await c.rollback();throw e;}finally{c.release();}
}catch(e){console.error(e.message);process.exitCode=1;}finally{await pool.end();}
