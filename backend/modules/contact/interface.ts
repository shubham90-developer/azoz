import { defaults } from "./defaults";
export type Catalogue = {url:string; publicId:string; originalName:string};
export type ContactContent = Omit<typeof defaults,"catalogue"> & {catalogue:{en:Catalogue|null;ar:Catalogue|null}};
export type Attachment = { publicId: string; resourceType: "image" | "raw"; originalName: string };
export type EnquiryStatus = "new" | "in-progress" | "resolved";
