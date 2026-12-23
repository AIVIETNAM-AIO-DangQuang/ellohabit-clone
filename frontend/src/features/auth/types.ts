export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
}

export interface UserPreferences {
  theme: "system" | "light" | "dark";
  week_starts_on: "monday" | "sunday";
  timezone: string;
  default_timer_mode: "stopwatch" | "countdown";
  notifications_enabled: boolean;
  habit_reminders_enabled: boolean;
  quit_milestones_enabled: boolean;
  timer_alerts_enabled: boolean;
}

export interface AuthMeResponse {
  user: UserProfile;
  preferences: UserPreferences;
}

export interface MessageResponse {
  message: string;
}
