import { NextRequest, NextResponse } from "next/server";
import TagProduct from "@/app/api/model/tagProduct.model";
import TagPrice from "@/app/api/model/tagPrice.model";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import { verifyPlatformAdmin } from "@/lib/platformAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request); if (auth.error) return auth.error;
  const products: any[] = await TagProduct.find().sort({ createdAt: -1 }).lean();
  const prices: any[] = await TagPrice.find({ tagProductId: { $in: products.map((product)=>product._id) }, isActive: true, effectiveFrom: { $lte: new Date() }, $or: [{ effectiveTo: null }, { effectiveTo: { $gt: new Date() } }] }).sort({ effectiveFrom: -1 }).lean();
  const priceMap = new Map(); prices.forEach((price)=>{const key=String(price.tagProductId);if(!priceMap.has(key))priceMap.set(key,price);});
  const inventory: any[] = await ProviderDevice.aggregate([{ $match: { tagProductId: { $in: products.map((product)=>product._id) }, mappingStatus: "confirmed" } }, { $group: { _id: "$tagProductId", total: { $sum: 1 }, online: { $sum: { $cond: [{ $eq: ["$status","online"] },1,0] } } } }]);
  const devices: any[] = await ProviderDevice.find({ provider: "minew" }).select("code status battery screenSize doubleSide tagProductId mappingStatus").sort({ code: 1 }).lean();
  const productNames = new Map(products.map((product) => [String(product._id), product.name]));
  return NextResponse.json({ products: products.map((product)=>{const price=priceMap.get(String(product._id));const stock=inventory.find((row)=>String(row._id)===String(product._id));return {...product,price:price?{id:price._id,unitAmount:price.unitAmount,currency:price.currency,effectiveFrom:price.effectiveFrom}:null,inventory:{total:stock?.total||0,online:stock?.online||0}};}), devices: devices.map((device) => ({ ...device, productName: device.tagProductId ? productNames.get(String(device.tagProductId)) || "Unknown product" : null })) });
}

export async function POST(request: NextRequest) {
  const auth = await verifyPlatformAdmin(request); if (auth.error) return auth.error;
  const body=await request.json(); const sku=String(body.sku||"").trim().toUpperCase(); const name=String(body.name||"").trim(); const unitAmount=Number(body.unitAmount); const currency=String(body.currency||"USD").toUpperCase();
  if(!sku||!name||!Number.isSafeInteger(unitAmount)||unitAmount<0)return NextResponse.json({error:"SKU, name, and a valid price are required"},{status:400});
  const deviceIds = Array.isArray(body.deviceIds) ? Array.from(new Set(body.deviceIds.map(String))) : [];
  const unavailable = await ProviderDevice.countDocuments({ _id: { $in: deviceIds }, mappingStatus: "confirmed", tagProductId: { $ne: null } });
  if (unavailable) return NextResponse.json({ error: "One or more selected devices already belong to another product" }, { status: 409 });
  try{const product=await TagProduct.create({sku,name,description:String(body.description||"").trim(),images:Array.isArray(body.images)?body.images.filter(Boolean).slice(0,6):[],provider:"minew",attributes:{screenSize:String(body.screenSize||""),doubleSide:String(body.doubleSide||"")},isActive:body.isActive!==false});const price=await TagPrice.create({tagProductId:product._id,currency,unitAmount,effectiveFrom:new Date(),effectiveTo:null,isActive:true});if(deviceIds.length)await ProviderDevice.updateMany({_id:{$in:deviceIds}},{$set:{tagProductId:product._id,mappingStatus:"confirmed",mappedBy:auth.admin.id,mappedAt:new Date()}});return NextResponse.json({product,price},{status:201});}catch(error:any){return NextResponse.json({error:error?.code===11000?"That SKU already exists":"Could not create product"},{status:409});}
}
