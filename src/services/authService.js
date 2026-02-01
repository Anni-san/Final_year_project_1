import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`; // Backend base URL from env

const AuthService = {
  // Login user
  login: async (email, password, role) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password, role });
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }
      return response.data; // { token, user: { id, username, email, role } }
    } catch (error) {
      throw new Error(error.response?.data?.msg || "Login failed. Please try again.");
    }
  },

  // Register user
  register: async (username, email, password, role, mobile) => {
    try {
      const response = await axios.post(`${API_URL}/register`, {
        username,
        email,
        password,
        role,
        mobile,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msg || "Registration failed. Please try again.");
    }
  },

  // Alias for signup (so you can call AuthService.signup)
  signup: async (username, email, password, role, mobile) => {
    return await AuthService.register(username, email, password, role, mobile);
  },

  // Get current user
  getCurrentUser: () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    return JSON.parse(atob(token.split(".")[1])); // decode payload
  },

  // Logout
  logout: () => {
    localStorage.removeItem("token");
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem("token");
    if (!token) return false;

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      // Check if token is expired
      const now = Date.now() / 1000;
      if (decoded.exp && decoded.exp < now) {
        localStorage.removeItem("token");
        return false;
      }
      return true;
    } catch (error) {
      localStorage.removeItem("token");
      return false;
    }
  },

  // Verify token with backend
  verifyToken: async () => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("No token found");

    try {
      const response = await axios.get(`${API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      localStorage.removeItem("token");
      throw new Error("Token verification failed");
    }
  },
};

export default AuthService;
