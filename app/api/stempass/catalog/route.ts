import { NextRequest, NextResponse } from "next/server";
import TagProduct from "@/app/api/model/tagProduct.model";
import TagPrice from "@/app/api/model/tagPrice.model";
import ProviderDevice from "@/app/api/model/providerDevice.model";
import StemPassTag from "@/app/api/model/stempassTag.model";
import TagOrder from "@/app/api/model/tagOrder.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request:NextRequest){
 const auth=await verifyStemPassAdmin(request,{area:"tags",action:"view"});if(auth.error)return auth.error;const now=new Date();
 const products:any[]=await TagProduct.find({isActive:true}).sort({name:1}).lean();const ids=products.map((product)=>product._id);
 const [prices,stock,allocated,reserved]:any[]=await Promise.all([
  TagPrice.find({tagProductId:{$in:ids},isActive:true,effectiveFrom:{$lte:now},$or:[{effectiveTo:null},{effectiveTo:{$gt:now}}]}).sort({effectiveFrom:-1}).lean(),
  ProviderDevice.aggregate([{$match:{tagProductId:{$in:ids},mappingStatus:"confirmed",status:"online"}},{$group:{_id:"$tagProductId",count:{$sum:1}}}]),
  StemPassTag.aggregate([{$match:{tagProductId:{$in:ids}}},{$group:{_id:"$tagProductId",count:{$sum:1}}}]),
  TagOrder.aggregate([{$match:{status:{$in:["awaiting_payment","paid","allocating"]}}},{$unwind:"$items"},{$group:{_id:"$items.tagProductId",count:{$sum:"$items.quantity"}}}]),
 ]);
 const map=(rows:any[])=>new Map(rows.map((row)=>[String(row._id),row]));const priceMap=new Map();prices.forEach((price:any)=>{const key=String(price.tagProductId);if(!priceMap.has(key))priceMap.set(key,price);});const stockMap=map(stock),allocatedMap=map(allocated),reservedMap=map(reserved);
 return NextResponse.json({products:products.map((product)=>{const key=String(product._id),price=priceMap.get(key);const total=stockMap.get(key)?.count||0;return{...product,price:price?{unitAmount:price.unitAmount,currency:price.currency}:null,availableQuantity:Math.max(0,total-(allocatedMap.get(key)?.count||0)-(reservedMap.get(key)?.count||0))};})});
}
