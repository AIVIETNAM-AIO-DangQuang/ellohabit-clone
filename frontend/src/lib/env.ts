import { z } from "zod";

const apiBaseUrlSchema = z
  .string()
  .min(1)
  .refine(
    (val) => val.startsWith("/") || /^https?:\/\/.+/.test(val),
    "NEXT_PUBLIC_API_BASE_URL must be an http(s) URL or a relative path starting with /",
  );

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("HelloHabit Clone"),
  NEXT_PUBLIC_API_BASE_URL: apiBaseUrlSchema.default("http://localhost:8000/api/v1"),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

export function getClientEnv(): ClientEnv {
  return clientEnvSchema.parse({
    NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV ?? "development",
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? "HelloHabit Clone",
    NEXT_PUBLIC_API_BASE_URL:
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1",
  });
}
