import { z } from "zod";
const text = z.string().trim().max(5000);
const field = z.object({label: text.min(1), placeholder: text, required: z.boolean()});
const opts = z.array(text.min(1)).min(1).max(100);
const languageSchema = z.object({
eyebrow: text,
heading: text,
description: text,
address: text,
email: z.email(),
phone: text,
mapEmbedUrl: z.url().refine(v => { const u = new URL(v); return u.protocol === "https:" && ["maps.google.com", "www.google.com", "google.com"].includes(u.hostname); }, "Use a Google Maps HTTPS URL"),
locationLabel: text,
emailLabel: text,
phoneLabel: text,
formTitle: text,
formDescription: text,
submitLabel: text,
successMessage: text,
sections: z.array(text.min(1)).length(5),
fields: z.object({fullName: field,companyName: field,mobile: field,email: field,location: field,projectType: field,operableWallSystem: field,width: field,height: field,area: field,timeline: field,floorPlan: field,sitePhotos: field,details: field}),
options: z.object({location: opts,projectType: opts,operableWallSystem: opts,timeline: opts})
}).partial();
export const contentSchema = languageSchema.extend({ar:languageSchema.optional(), catalogueLabel:z.object({en:text.min(1),ar:text.min(1)}).optional()});
const optionalText = z.string().trim().max(5000).optional().default("");
const dimension = z.preprocess(v => v === "" || v == null ? undefined : v, z.coerce.number().finite().min(0).optional());
export const enquirySchema = z.object({
 fullName: optionalText, companyName: optionalText, mobile: optionalText, email: optionalText,
 location: optionalText, projectType: optionalText, operableWallSystem: optionalText, timeline: optionalText,
 width: dimension, height: dimension, area: dimension, details: optionalText,
}).superRefine((v,ctx) => {
 if(v.email && !z.email().safeParse(v.email).success) ctx.addIssue({code:"custom",path:["email"],message:"Invalid email"});
 if(v.mobile && !/^[+0-9\s-]{9,20}$/.test(v.mobile)) ctx.addIssue({code:"custom",path:["mobile"],message:"Invalid mobile"});
});
export const statusSchema = z.object({status:z.enum(["new","in-progress","resolved"])});
