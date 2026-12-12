
import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

const cartItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    qty: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
  },
  { _id: false }
);

const cartSchema = new Schema(
  {
    // Cart owner
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // One cart belongs to one shop only
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Seller",
      required: true,
    },

    // Products inside the cart
    products: {
      type: [cartItemSchema],
      default: [],
    },

    // Total cart amount
    total: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Automatically expire cart after 10 days
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      expires: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// One cart per user per shop
cartSchema.index(
  { userId: 1, shopId: 1 },
  { unique: true }
);

// Reusable model
export const Cart =
  models.Cart || model("Cart", cartSchema);

export default Cart;
