import { Schema, models, model } from "mongoose";

const CustomerSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    orders: [{ type: Schema.Types.ObjectId, ref: "Order" }],
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastOrderDate: { type: Date },
    isActive: { type: Boolean, default: true },
    preferences: {
      newsletter: { type: Boolean, default: false },
      smsUpdates: { type: Boolean, default: false }
    }
  },
  { timestamps: true }
);

const Customer = models.Customer || model("Customer", CustomerSchema);

export default Customer;