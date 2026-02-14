const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const apiClient = {
  async req(endpoint, method = "GET", body = null, token = null) {
    const headers = {
      "Content-Type": "application/json",
    };

    // If no token passed, try to get from localStorage (auto-attach)
    if (!token) {
      const storedToken = localStorage.getItem("kiroku_token");
      if (storedToken) {
        headers["Authorization"] = `Bearer ${storedToken}`;
      }
    } else {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const config = {
      method,
      headers,
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "API Error");
      }
      return data;
    } catch (error) {
      console.error(`API Request failed: ${endpoint}`, error);
      throw error;
    }
  },

  get(endpoint) {
    return this.req(endpoint, "GET");
  },

  post(endpoint, body) {
    return this.req(endpoint, "POST", body);
  },

  delete(endpoint) {
    return this.req(endpoint, "DELETE");
  }
};

export default apiClient;
