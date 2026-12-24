import multer from "multer";
import cloudinary from "../../config/cloudinary";
import type { Attachment } from "./interface";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
const images = ["image/jpeg","image/png","image/webp","image/gif"];
export const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:10*1024*1024,files:6,fields:20,fieldSize:10000},fileFilter:(_req,file,cb)=>{
 const image = images.includes(file.mimetype);
 const drawing = file.fieldname === "floorPlan" && [".pdf",".dwg",".dxf"].includes(extname(file.originalname).toLowerCase());
 if(image || drawing) cb(null,true); else cb(new Error("Unsupported attachment type"));
}}).fields([{name:"floorPlan",maxCount:1},{name:"sitePhotos",maxCount:5}]);
export const saveFile = (file:Express.Multer.File):Promise<Attachment> => new Promise((resolve,reject)=>{
 const resourceType = images.includes(file.mimetype) ? "image" : "raw";
 const stream = cloudinary.uploader.upload_stream({folder:"azoz/contact-enquiries",resource_type:resourceType,type:"authenticated",...(resourceType === "raw" ? {public_id:randomUUID()+extname(file.originalname).toLowerCase()} : {})},(err,result)=>{
 if(err || !result) return reject(err ?? new Error("Upload failed"));
 resolve({publicId:result.public_id,resourceType,originalName:file.originalname});
 }); stream.end(file.buffer);
});
export const removeFile = (f:Attachment) => cloudinary.uploader.destroy(f.publicId,{resource_type:f.resourceType,type:"authenticated"});

export const catalogueUpload=multer({storage:multer.memoryStorage(),limits:{fileSize:10*1024*1024,files:1},fileFilter:(_req,file,cb)=>{
 if(file.mimetype==="application/pdf" && extname(file.originalname).toLowerCase()===".pdf") cb(null,true); else cb(new Error("Only PDF files are allowed"));
}}).single("catalogue");
export const saveCatalogue=(file:Express.Multer.File):Promise<import("./interface").Catalogue>=>new Promise((resolve,reject)=>{
 const stream=cloudinary.uploader.upload_stream({folder:"azoz/contact-catalogues",resource_type:"raw",type:"upload",public_id:randomUUID()+".pdf"},(err,result)=>{
 if(err || !result) return reject(err ?? new Error("Catalogue upload failed"));
 resolve({url:result.secure_url,publicId:result.public_id,originalName:file.originalname});
 });stream.end(file.buffer);
});
export const removeCatalogue=(publicId:string)=>cloudinary.uploader.destroy(publicId,{resource_type:"raw",type:"upload",invalidate:true});
