"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authApi } from "@/features/auth/api";
import { clearAllDrafts } from "@/lib/draft-storage";

export const AUTH_ME_QUERY_KEY = ["auth", "me"] as const;
const AUTH_CHANNEL_NAME = "hh_auth";

export function broadcastAuthLogout(): void {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
  channel.postMessage({ type: "logout" });
  channel.close();
}

export function useAuthSession(enabled = true) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: AUTH_ME_QUERY_KEY,
    queryFn: async () => {
      const res = await authApi.me();
      return res.data;
    },
    enabled,
    retry: false,
    staleTime: 60_000,
  });

  // Cross-tab logout synchronization (spec.md Edge Cases)
  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
      if (event.data?.type === "logout") {
        clearAllDrafts();
        queryClient.clear();
        router.replace("/login");
      }
    };
    return () => {
      channel.close();
    };
  }, [queryClient, router]);

  return query;
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clearAllDrafts();
      queryClient.clear();
      broadcastAuthLogout();
      router.replace("/login");
    },
  });
}
