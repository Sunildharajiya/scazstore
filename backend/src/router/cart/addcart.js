import express from "express";
import mongoose from "mongoose";

import { authenticate } from "../../middleware/authentication.js";

import { Cart } from "../../db/models/cart.model.js";
import { Product } from "../../db/models/products.model.js";
import { Seller } from "../../db/models/seller.model.js";

export const addCartRouter = express.Router();

addCartRouter.put("/", authenticate, async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { cartId, productId, qty = 1 } = req.body;

    // Validate user
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    // Validate request
    if (
      !mongoose.Types.ObjectId.isValid(cartId) ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart ID or product ID.",
      });
    }

    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer.",
      });
    }

    // Find cart using cartId and verify ownership
    const cart = await Cart.findOne({
      _id: cartId,
      userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    // Find product
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable.",
      });
    }

    // Find which shop owns this product
    const seller = await Seller.findOne({
      productsListed: product._id,
    }).select("_id");

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Product shop not found.",
      });
    }

    // Ensure product belongs to the cart's shop
    if (seller._id.toString() !== cart.shopId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You can only add products from the same shop to this cart.",
      });
    }

    // Find existing product in cart
    const existingItem = cart.products.find(
      (item) => item.productId.toString() === productId
    );

    const newQty = existingItem
      ? existingItem.qty + qty
      : qty;

    // Check available stock
    if (newQty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items are available.`,
      });
    }

    // Update quantity or add new product
    if (existingItem) {
      existingItem.qty = newQty;
    } else {
      cart.products.push({
        productId: product._id,
        qty,
      });
    }

    // Recalculate cart total
    const cartProducts = await Product.find({
      _id: {
        $in: cart.products.map((item) => item.productId),
      },
    }).select("_id price");

    const priceMap = new Map(
      cartProducts.map((item) => [
        item._id.toString(),
        item.price,
      ])
    );

    cart.total = cart.products.reduce((total, item) => {
      const price = priceMap.get(item.productId.toString()) ?? 0;
      return total + price * item.qty;
    }, 0);

    // Save cart without modifying expiresAt
    await cart.save();

    return res.status(200).json({
      success: true,
      message: existingItem
        ? "Cart quantity updated successfully."
        : "Product added to cart successfully.",
      cart,
    });

  } catch (error) {
    console.error("[ADD_CART_ERROR]", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
});