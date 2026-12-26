
import { API_BASE_URL } from "./config.api.js";

export const checkServerHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/h`, {
      method: "GET",
      headers: {
        Accept: "text/plain, application/json",
      },
    });

    const message = await response.text();

    return {
      success: response.ok,
      status: response.status,
      message:
        message || response.statusText || "Server responded.",
    };
  } catch (error) {
    return {
      success: false,
      status: 0,
      message:
        error.message || "Unable to reach the backend.",
    };
  }
};
