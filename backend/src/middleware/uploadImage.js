import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
const dir=path.resolve('uploads');fs.mkdirSync(dir,{recursive:true});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024},fileFilter:(req,file,cb)=>{if(!['image/jpeg','image/png','image/webp'].includes(file.mimetype))return cb(new Error('Only JPG, PNG or WebP images are allowed'));cb(null,true);}});
export function serviceImage(req,res,next){upload.single('image')(req,res,async err=>{if(err)return res.status(400).json({success:false,message:err.message});if(!req.file)return res.status(400).json({success:false,message:'Please choose an image'});try{const filename=`service-${Date.now()}-${Math.round(Math.random()*1e9)}.webp`;await sharp(req.file.buffer).rotate().resize(1400,1000,{fit:'inside',withoutEnlargement:true}).webp({quality:80, effort:5}).toFile(path.join(dir,filename));req.file.filename=filename;next();}catch(e){next(e);}});}
