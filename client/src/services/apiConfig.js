const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const defaultApiUrl = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "https://scazstore.vercel.app/api";

export const API_BASE_URL = (configuredApiUrl || defaultApiUrl).replace(/\/+$/, "");
export const API_ORIGIN = new URL(API_BASE_URL).origin;
