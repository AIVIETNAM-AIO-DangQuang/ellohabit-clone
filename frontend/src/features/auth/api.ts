import { apiClient } from "@/lib/api-client";
import type { AuthMeResponse, MessageResponse, UserProfile } from "@/features/auth/types";

export const authApi = {
  register(payload: {
    display_name: string;
    email: string;
    password: string;
    timezone: string;
  }) {
    return apiClient.post<AuthMeResponse>("/auth/register", payload);
  },

  login(payload: { email: string; password: string }) {
    return apiClient.post<AuthMeResponse>("/auth/login", payload);
  },

  logout() {
    return apiClient.post<MessageResponse>("/auth/logout");
  },

  me() {
    return apiClient.get<AuthMeResponse>("/auth/me");
  },

  requestPasswordReset(payload: { email: string }) {
    return apiClient.post<MessageResponse>("/auth/password-reset/request", payload);
  },

  confirmPasswordReset(payload: { token: string; new_password: string }) {
    return apiClient.post<MessageResponse>("/auth/password-reset/confirm", payload);
  },

  updateProfile(payload: { display_name: string; avatar_url: string | null }) {
    return apiClient.patch<UserProfile>("/settings/profile", payload);
  },
};
