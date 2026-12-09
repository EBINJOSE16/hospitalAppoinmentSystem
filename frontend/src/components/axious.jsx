import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
});

// If the admin deactivated this account while it was logged in, the server
// answers ACCOUNT_INACTIVE: clear the saved login and go back to the login page.
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.data?.code === "ACCOUNT_INACTIVE") {
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");
      sessionStorage.setItem("loginMessage", error.response.data.message);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default instance;
