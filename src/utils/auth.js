// src/auth.js
import api from "./api";

export async function login({ email, password }) {
  // Adjust endpoint to your actual login API
  return api.post("/login", { username: email, password });
}

export async function getProfile() {
  return api.get("/profile");
}

// Add more API functions as needed
