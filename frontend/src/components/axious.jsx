import axios from "axios";
import { API } from "../constants/api";

const instance = axios.create({
  baseURL: API,
  withCredentials: true,
});

// The server ends a login when:
//  - ACCOUNT_INACTIVE: an admin deactivated this account while it was logged in
//  - SESSION_EXPIRED:  the login ran out (logins last 7 days by default) or is invalid
// In both cases the saved login is cleared and the person is sent to the login page,
// instead of pages staying "logged in" and failing to load their data.
const LOGOUT_CODES = ["ACCOUNT_INACTIVE", "SESSION_EXPIRED"];

const handleAuthError = (error) => {
  const data = error?.response?.data;
  const wasLoggedIn = localStorage.getItem("isAuthenticated") === "true";

  if (LOGOUT_CODES.includes(data?.code) && wasLoggedIn) {
    localStorage.removeItem("user");
    localStorage.removeItem("isAuthenticated");
    sessionStorage.setItem("loginMessage", data.message);
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }
  return Promise.reject(error);
};

instance.interceptors.response.use((response) => response, handleAuthError);
// some pages (e.g. the Admin Panel) call axios directly, so cover those too
axios.interceptors.response.use((response) => response, handleAuthError);

export default instance;
