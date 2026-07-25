"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { authAPI } from "@/lib/api";
import { useRouter } from "next/navigation";

export function useAuth() {
  const { user, token, isAuthenticated, isLoading, login, logout, setUser, setLoading } =
    useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("access_token");
      if (storedToken && !user) {
        try {
          const response = await authAPI.getProfile();
          setUser(response.data);
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const handleLogin = async (email: string, password: string) => {
    const response = await authAPI.login(email, password);
    const { user: userData, access_token } = response.data;
    login(userData, access_token);
    if (userData?.role === "doctor") {
      router.push("/doctor");
    } else if (userData?.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }
    return userData;
  };

  const handleRegister = async (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    age?: number;
    gender?: string;
    role?: string;
  }) => {
    const response = await authAPI.register(data as any);
    const { user: userData, access_token } = response.data;
    login(userData, access_token);
    if (userData?.role === "doctor") {
      router.push("/doctor");
    } else if (userData?.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }
    return userData;
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    setUser,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
  };
}
