import { Schema, models, model } from "mongoose";

const OrderItemSchema = new Schema({
  tagProductId: { type: Schema.Types.ObjectId, ref: "TagProduct", required: true },
  productName: { type: String, required: true }, sku: { type: String, required: true },
  image: { type: String, default: "" }, quantity: { type: Number, required: true, min: 1 },
  unitAmount: { type: Number, required: true, min: 0 }, currency: { type: String, required: true },
}, { _id: false });
const TagOrderSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  orderNumber: { type: String, required: true, unique: true }, items: { type: [OrderItemSchema], required: true },
  totalAmount: { type: Number, required: true, min: 0 }, currency: { type: String, required: true },
  status: { type: String, enum: ["awaiting_payment","paid","allocating","ready","cancelled","refunded"], default: "awaiting_payment", index: true },
  paymentProvider: { type: String, default: "" }, paymentReference: { type: String, default: "" }, paidAt: { type: Date, default: null },
  requestedBy: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
}, { timestamps: true });
TagOrderSchema.index({ organizationId: 1, createdAt: -1 });
export default models.TagOrder || model("TagOrder", TagOrderSchema);
