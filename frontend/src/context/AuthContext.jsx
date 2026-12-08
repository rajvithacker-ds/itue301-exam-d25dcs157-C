import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../utils/helpers";

const AuthContext = createContext(null);

// read saved login from localStorage so a refresh keeps the user logged in
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem("medislot_auth")) || { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSaved);
  const navigate = useNavigate();

  const login = (user, token) => {
    const next = { user, token, role: user.role };
    localStorage.setItem("medislot_auth", JSON.stringify(next));
    setAuth(next);
  };

  const logout = () => {
    localStorage.removeItem("medislot_auth");
    setAuth({ user: null, token: null, role: null });
  };

  // fetch helper: adds the Bearer token, throws on errors, logs out on 401
  const authFetch = async (path, options = {}) => {
    const res = await fetch(API_URL + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(auth.token ? { Authorization: "Bearer " + auth.token } : {}),
        ...options.headers,
      },
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && auth.token) {
      logout();
      navigate("/");
    }
    if (!res.ok) {
      const err = new Error(data.message || "Request failed");
      err.status = res.status;
      throw err;
    }
    data.cacheStatus = res.headers.get("X-Cache"); // HIT / MISS on GET /doctors
    return data;
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout, authFetch }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
