import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

export default function useAuth() {
  async function registerUser(formData) {
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          avatar_id: "default",
        },
      },
    });
    if (error) {
      return { success: false, message: error.message };
    }

    return { success: true, user: data.user };
  }
  //Login Logic
  async function loginUser(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, message: "Invalid email or password" };
    }

    return { success: true, user: data.user };
  }

  // Logout Logic
  async function logoutUser() {
    const { error } = await supabase.auth.signOut();

    if (error) console.error("Error logging out: ", error.message);
  }

  // Reset Password Logic
  async function resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });

    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, message: "Recovery email sent." };
  }

  async function getCurrentUser() {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.user || null;
  }

  return {
    registerUser,
    loginUser,
    logoutUser,
    resetPassword,
    getCurrentUser,
  };
}
