import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  register as registerAccount,
  signIn,
  signOut,
} from "@/features/auth/authApi";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((requestError) => {
        if (active && requestError.response?.status !== 401) {
          setError("Could not connect to the sign-in service. Check the API and try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const signedInUser = await signIn(email, password);
      setUser(signedInUser);
      return true;
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not sign in. Check your connection and try again."
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function register(fullName, email, password, role) {
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const result = await registerAccount(fullName, email, password, role);
      setNotice(result.message);
      return true;
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not create your account. Check your connection and try again."
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    setError("");

    try {
      await signOut();
      setUser(null);
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }

  const value = { user, loading, submitting, error, notice, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
