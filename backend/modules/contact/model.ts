import { Schema, model } from "mongoose";
import { defaults } from "./defaults";
const content = new Schema({singleton:{type:String,unique:true,required:true}, content:{type:Schema.Types.Mixed,required:true,default:()=>defaults}}, {timestamps:true});
export const ContactPage = model("AzozContactPage",content);
const attachment = new Schema({publicId:String,resourceType:{type:String,enum:["image","raw"]},originalName:String},{_id:false});
const enquiry = new Schema({
 fullName:String,companyName:String,mobile:String,email:String,location:String,projectType:String,operableWallSystem:String,timeline:String,details:String,
 width:Number,height:Number,area:Number,floorPlan:[attachment],sitePhotos:[attachment],status:{type:String,enum:["new","in-progress","resolved"],default:"new",index:true}
},{timestamps:true});
export const ContactEnquiry = model("AzozContactEnquiry",enquiry);
