
/**
 * ScazStore API Configuration
 *
 * Production:
 * Netlify frontend -> Netlify proxy -> Vercel backend
 *
 * Development:
 * Configure VITE_API_BASE_URL in .env
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export const API_BASE_URL = API_BASE.replace(/\/+$/, "");

// Centralized API endpoints
export const API_ENDPOINTS = {
  health: "/h",

  auth: {
    login: "/users/login",
    signup: "/users/signup",
    refresh: "/users/newAxcToken",
  },

  account: {
    profile: "/users/profile",
    updateProfile: "/users/profileUpdate",
    addresses: "/users/addresses",
    address: "/users/address",
    orders: "/user/orders",
  },

  products: {
    all: "/product/products",
  },

  cart: {
    items: "/cart/items",
  },
};

// Build complete API URL
export const getApiUrl = (endpoint = "") => {
  const path = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  return `${API_BASE_URL}${path}`;
};

// Common request headers
export const getApiHeaders = (options = {}) => ({
  ...(options.body
    ? { "Content-Type": "application/json" }
    : {}),
  Accept: "application/json",
  ...options.headers,
});

