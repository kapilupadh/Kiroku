import apiClient from "../lib/apiClient";
import { useState } from "react";

export default function useAuth() {
  async function registerUser(formData) {
    try {
      const data = await apiClient.post("/auth/register", {
        email: formData.email,
        password: formData.password,
        username: formData.email.split("@")[0], // Simple username generation for now
        firstName: formData.firstName,
        lastName: formData.lastName,
      });

      // Save session
      if (data.token) {
        localStorage.setItem("kiroku_token", data.token);
        localStorage.setItem("kiroku_user", JSON.stringify(data.user));
      }

      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async function loginUser(email, password) {
    try {
      const data = await apiClient.post("/auth/login", { email, password });

      if (data.token) {
        localStorage.setItem("kiroku_token", data.token);
        localStorage.setItem("kiroku_user", JSON.stringify(data.user));
      }

      return { success: true, user: data.user };
    } catch (error) {
      return {
        success: false,
        message: error.message || "Invalid credentials",
      };
    }
  }

  async function logoutUser() {
    localStorage.removeItem("kiroku_token");
    localStorage.removeItem("kiroku_user");
    // Optional: Call logout endpoint if needed
  }

  async function resetPassword(email) {
    try {
      const data = await apiClient.post("/auth/forgot-password", { email });
      if (data.success) {
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async function confirmReset(email, otp, newPassword) {
    try {
      const data = await apiClient.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      if (data.success) {
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async function getCurrentUser() {
    const storedUser = localStorage.getItem("kiroku_user");
    if (storedUser) {
      return JSON.parse(storedUser);
    }
    return null;
  }

  return {
    registerUser,
    loginUser,
    logoutUser,
    resetPassword,
    confirmReset,
    getCurrentUser,
  };
}
