import express from 'express'
import mongoose from "mongoose";
export const updateProfileRoute = express.Router()

import { User } from "../../db/models/users.model.js";
import { authenticate } from "../../middleware/authentication.js";

// PATCH /api/users/profileUpdate
const profileUpdate = async (req, res) => {
  try {
    const userId = req.user?.userId

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    const {
      firstName,
      lastName,
      userName,
      secondryMobile,
      deliveryAddress,
    } = req.body;

    // Build an update object using only permitted fields
    const updates = {};

    // First name
    if (firstName !== undefined) {
      if (typeof firstName !== "string" || !firstName.trim()) {
        return res.status(400).json({
          success: false,
          message: "First name cannot be empty.",
        });
      }

      updates.firstName = firstName.trim();
    }

    // Last name (schema uses LastName)
    if (lastName !== undefined) {
      if (typeof lastName !== "string" || !lastName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Last name cannot be empty.",
        });
      }

      updates.LastName = lastName.trim();
    }

    // Username
    if (userName !== undefined) {
      if (
        typeof userName !== "string" ||
        !/^@?[a-zA-Z0-9_]+$/.test(userName.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid username.",
        });
      }

      updates.userName = userName.trim();
    }

    // Secondary mobile
    if (secondryMobile !== undefined) {
      if (typeof secondryMobile !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid secondary mobile number.",
        });
      }

      const mobile = secondryMobile.trim();

      if (mobile && !/^\+?[1-9]\d{6,14}$/.test(mobile)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid secondary mobile number.",
        });
      }

      updates.secondryMobile = mobile || undefined;
    }

    // Delivery address
    if (deliveryAddress !== undefined) {
      if (
        !deliveryAddress ||
        typeof deliveryAddress !== "object" ||
        Array.isArray(deliveryAddress)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid delivery address.",
        });
      }

      if (deliveryAddress.fullAddress !== undefined) {
        const address = deliveryAddress.fullAddress.trim();

        if (typeof deliveryAddress.fullAddress !== "string") {
          return res.status(400).json({
            success: false,
            message: "Invalid delivery address.",
          });
        }

        if (address.length < 10 || address.length > 500) {
          return res.status(400).json({
            success: false,
            message: "Address must contain between 10 and 500 characters.",
          });
        }

        updates["deliveryAddress.fullAddress"] = address;
      }

      if (deliveryAddress.pincode !== undefined) {
        if (typeof deliveryAddress.pincode !== "string") {
          return res.status(400).json({
            success: false,
            message: "Invalid pincode.",
          });
        }

        const pincode = deliveryAddress.pincode.trim();

        if (pincode && !/^[a-zA-Z0-9\s-]{3,10}$/.test(pincode)) {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid pincode.",
          });
        }

        updates["deliveryAddress.pincode"] = pincode;
      }

      const allowedAddressKeys = ["fullAddress", "pincode"];

      const invalidKeys = Object.keys(deliveryAddress).filter(
        (key) => !allowedAddressKeys.includes(key)
      );

      if (invalidKeys.length) {
        return res.status(400).json({
          success: false,
          message: "Unsupported delivery address field.",
        });
      }
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No valid profile changes provided.",
      });
    }

    // Update only the authenticated user's document
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "-password -refreshTokenHash -__v"
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Profile update error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username is already taken.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors)
          .map((err) => err.message)
          .join(", "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error while updating profile.",
    });
  }
};

updateProfileRoute.patch("/",authenticate,profileUpdate)