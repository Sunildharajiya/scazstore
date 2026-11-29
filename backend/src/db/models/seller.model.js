
import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

// Shop address
const addressSchema = new Schema(
  {
    fullAddress: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      default: "India",
    },
  },
  { _id: false }
);

// Shop details
const shopDetailsSchema = new Schema(
  {
    shopName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    contactNumber: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const sellerSchema = new Schema(
  {
    // Reference to the registered customer/user account
    refUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Seller information
    shopOwner: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    dob: {
      type: Date,
      required: true,
    },

    // MongoDB automatically generates _id.
    // Use this _id as the shop ID.

    // Shop location using GeoJSON
    shopLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coordinates) =>
            coordinates.length === 2 &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90,
          message: "Invalid shop coordinates.",
        },
      },
    },

    // Business agreement
    agreement: {
      signed: {
        type: Boolean,
        default: false,
      },
      signedAt: {
        type: Date,
        default: null,
      },
      version: {
        type: String,
        default: null,
      },
    },

    // Payment details
    upiId: {
      type: String,
      trim: true,
      lowercase: true,
    },

    // Business details
    address: {
      type: addressSchema,
      required: true,
    },

    gstNumber: {
      type: String,
      uppercase: true,
      trim: true,
      match: [
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
        "Invalid GST number.",
      ],
    },

    shopDetails: {
      type: shopDetailsSchema,
      required: true,
    },

   legalDocuments: {
    type: String,
    default: null,
  },

    // References to products owned by this seller
    productsListed: [
      {
        type: Schema.Types.ObjectId,
        ref: "Product",
      },
    ],

    // Seller account status
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Geospatial index
sellerSchema.index({
  shopLocation: "2dsphere",
});

// Text search index
sellerSchema.index({
  shopOwner: "text",
  "shopDetails.shopName": "text",
  "shopDetails.description": "text",
  "shopDetails.tags": "text",
});

// Reusable Seller model
export const Seller =
  models.Seller || model("Seller", sellerSchema);

export default Seller;
