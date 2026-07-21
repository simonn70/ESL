import { NextRequest, NextResponse } from "next/server";
import TagProduct from "@/app/api/model/tagProduct.model";
import TagPrice from "@/app/api/model/tagPrice.model";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";

export async function PATCH(request:NextRequest,{params}:{params:{id:string}}){
  const auth=await verifyPlatformAdmin(request);if(auth.error)return auth.error;const body=await request.json();
  const product:any=await TagProduct.findById(params.id);if(!product)return NextResponse.json({error:"Product not found"},{status:404});
  const deviceIds = Array.isArray(body.deviceIds) ? Array.from(new Set(body.deviceIds.map(String))) : null;
  if (deviceIds) {
    const unavailable = await ProviderDevice.countDocuments({ _id: { $in: deviceIds }, mappingStatus: "confirmed", tagProductId: { $nin: [null, product._id] } });
    if (unavailable) return NextResponse.json({ error: "One or more selected devices belong to another product" }, { status: 409 });
  }
  ["name","description","isActive"].forEach((key)=>{if(body[key]!==undefined)product[key]=body[key];});if(Array.isArray(body.images))product.images=body.images.filter(Boolean).slice(0,6);if(body.screenSize!==undefined)product.attributes={...(product.attributes||{}),screenSize:String(body.screenSize)};if(body.doubleSide!==undefined)product.attributes={...(product.attributes||{}),doubleSide:String(body.doubleSide)};await product.save();
  if(body.unitAmount!==undefined){const amount=Number(body.unitAmount);if(!Number.isSafeInteger(amount)||amount<0)return NextResponse.json({error:"Price must be a non-negative integer in minor units"},{status:400});const now=new Date();await TagPrice.updateMany({tagProductId:product._id,isActive:true,effectiveTo:null},{$set:{effectiveTo:now,isActive:false}});await TagPrice.create({tagProductId:product._id,currency:String(body.currency||"USD").toUpperCase(),unitAmount:amount,effectiveFrom:now,effectiveTo:null,isActive:true});}
  if (deviceIds) {
    await ProviderDevice.updateMany({ tagProductId: product._id, _id: { $nin: deviceIds } }, { $set: { tagProductId: null, mappingStatus: "unmapped", mappedBy: null, mappedAt: null } });
    if (deviceIds.length) await ProviderDevice.updateMany({ _id: { $in: deviceIds } }, { $set: { tagProductId: product._id, mappingStatus: "confirmed", mappedBy: auth.admin.id, mappedAt: new Date() } });
  }
  return NextResponse.json({product});
}
