"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Globe, LogOut, Palette, Shield, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme, type ThemeMode } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { AUTH_ME_QUERY_KEY, useAuthSession, useLogout } from "@/features/auth/hooks/useAuth";
import {
  changePasswordApi,
  deleteAccountApi,
  listNotificationsApi,
  markAllNotificationsReadApi,
  updatePreferencesApi,
} from "@/features/settings/api";
import { ProfileCard } from "@/features/settings/components/ProfileCard";
import { detectBrowserTimezone } from "@/lib/date-tz";
import { ApiRequestError } from "@/types/api";

const COMMON_TIMEZONES = [
  "Asia/Ho_Chi_Minh",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "UTC",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { setTheme } = useTheme();
  const { data } = useAuthSession();
  const logoutMutation = useLogout();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");

  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: listNotificationsApi,
    enabled: Boolean(data),
  });

  const updatePrefs = useMutation({
    mutationFn: updatePreferencesApi,
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["calendar"] });
      void qc.invalidateQueries({ queryKey: ["habits"] });
      setTheme(updated.theme);
      toast({ title: "Đã lưu tùy chọn cá nhân", variant: "success" });
    },
    onError: (err) => {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật tùy chọn",
        variant: "error",
      });
    },
  });

  const changePassword = useMutation({
    mutationFn: changePasswordApi,
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      toast({ title: "Đã đổi mật khẩu thành công", variant: "success" });
    },
    onError: (err) => {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể đổi mật khẩu",
        variant: "error",
      });
    },
  });

  const deleteAccount = useMutation({
    mutationFn: deleteAccountApi,
    onSuccess: () => {
      qc.clear();
      router.replace("/login");
    },
    onError: (err) => {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa tài khoản",
        variant: "error",
      });
    },
  });

  const markAllRead = useMutation({
    mutationFn: markAllNotificationsReadApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  if (!data) return null;

  const prefs = data.preferences;
  const tzList = COMMON_TIMEZONES.includes(prefs.timezone as (typeof COMMON_TIMEZONES)[number])
    ? [...COMMON_TIMEZONES]
    : [prefs.timezone, ...COMMON_TIMEZONES];

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 8) {
      toast({ title: "Mật khẩu mới phải từ 8 ký tự gồm chữ và số", variant: "warning" });
      return;
    }
    changePassword.mutate({ current_password: currentPassword, new_password: newPassword });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Cài đặt tài khoản &amp; Cá nhân hóa
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Quản lý hồ sơ, giao diện, múi giờ, thông báo và bảo mật tài khoản.
        </p>
      </div>

      {/* 1. Profile */}
      <ProfileCard user={data.user} />

      {/* 2. Theme & Personal Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>Giao diện &amp; Tùy chọn cá nhân</span>
          </CardTitle>
          <CardDescription>
            Thay đổi chủ đề Sáng/Tối, ngày bắt đầu tuần và chế độ bộ đếm giờ mặc định.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium">Chủ đề giao diện</span>
            <SegmentedControl<ThemeMode>
              ariaLabel="Chọn chủ đề giao diện"
              value={prefs.theme}
              onChange={(theme) => updatePrefs.mutate({ theme })}
              options={[
                { value: "system", label: "Hệ thống" },
                { value: "light", label: "Sáng" },
                { value: "dark", label: "Tối" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium">Ngày bắt đầu tuần</span>
            <SegmentedControl<"monday" | "sunday">
              ariaLabel="Chọn ngày bắt đầu tuần"
              value={prefs.week_starts_on}
              onChange={(week_starts_on) => updatePrefs.mutate({ week_starts_on })}
              options={[
                { value: "monday", label: "Thứ Hai" },
                { value: "sunday", label: "Chủ Nhật" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium">Chế độ Bộ đếm giờ mặc định</span>
            <SegmentedControl<"countdown" | "stopwatch">
              ariaLabel="Chọn chế độ đếm giờ mặc định"
              value={prefs.default_timer_mode}
              onChange={(default_timer_mode) => updatePrefs.mutate({ default_timer_mode })}
              options={[
                { value: "countdown", label: "Đếm ngược" },
                { value: "stopwatch", label: "Bấm giờ" },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* 3. Timezone */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>Múi giờ (IANA Timezone)</span>
          </CardTitle>
          <CardDescription>
            Đảm bảo ranh giới ngày, lịch trình và chuỗi thói quen luôn chính xác theo khu vực của bạn.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <Select
              id="settings-timezone"
              label="Múi giờ hiện tại"
              value={prefs.timezone}
              onChange={(e) => updatePrefs.mutate({ timezone: e.target.value })}
            >
              {tzList.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="outline"
            size="md"
            onClick={() => updatePrefs.mutate({ timezone: detectBrowserTimezone() })}
          >
            Tự động phát hiện trình duyệt
          </Button>
        </CardContent>
      </Card>

      {/* 4. Notifications Settings & Center */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Cài đặt thông báo</span>
              {(notificationsQuery.data?.unread_count ?? 0) > 0 && (
                <Badge variant="brand">{notificationsQuery.data?.unread_count} mới</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Bật/tắt lời nhắc thói quen, cột mốc từ bỏ và cảnh báo hoàn tất bộ đếm giờ.
            </CardDescription>
          </div>
          {(notificationsQuery.data?.unread_count ?? 0) > 0 && (
            <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()}>
              Đánh dấu tất cả đã đọc
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-1">
            <span className="text-sm font-medium">Bật toàn bộ thông báo</span>
            <Switch
              checked={prefs.notifications_enabled}
              onCheckedChange={(notifications_enabled) =>
                updatePrefs.mutate({ notifications_enabled })
              }
              ariaLabel="Bật toàn bộ thông báo"
            />
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-sm">Lời nhắc thói quen</span>
            <Switch
              checked={prefs.habit_reminders_enabled}
              onCheckedChange={(habit_reminders_enabled) =>
                updatePrefs.mutate({ habit_reminders_enabled })
              }
              ariaLabel="Bật lời nhắc thói quen"
            />
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-sm">Thông báo cột mốc Quit Tracker</span>
            <Switch
              checked={prefs.quit_milestones_enabled}
              onCheckedChange={(quit_milestones_enabled) =>
                updatePrefs.mutate({ quit_milestones_enabled })
              }
              ariaLabel="Bật thông báo cột mốc Quit Tracker"
            />
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-sm">Cảnh báo hoàn thành Bộ đếm giờ</span>
            <Switch
              checked={prefs.timer_alerts_enabled}
              onCheckedChange={(timer_alerts_enabled) =>
                updatePrefs.mutate({ timer_alerts_enabled })
              }
              ariaLabel="Bật cảnh báo bộ đếm giờ"
            />
          </div>
        </CardContent>
      </Card>

      {/* 5. Account Security */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>Bảo mật tài khoản</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
            <Input
              type="password"
              label="Mật khẩu hiện tại"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              label="Mật khẩu mới (≥ 8 ký tự)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button type="submit" variant="primary" isLoading={changePassword.isPending}>
              Đổi mật khẩu
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">Đăng xuất khỏi thiết bị này</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Kết thúc phiên đăng nhập hiện tại an toàn trên trình duyệt này.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              isLoading={logoutMutation.isPending}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Đăng xuất</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <div>
              <p className="text-sm font-semibold text-[var(--accent-coral)]">Xóa tài khoản vĩnh viễn</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Xóa toàn bộ thói quen, công việc, nhật ký và dữ liệu liên quan. Không thể hoàn tác.
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => setDeleteDialogOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Xóa tài khoản</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title="Xác nhận xóa tài khoản"
        description="Nhập mật khẩu hiện tại để xác nhận xóa vĩnh viễn tài khoản của bạn."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteDialogOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              isLoading={deleteAccount.isPending}
              onClick={() => deleteAccount.mutate(deletePassword)}
            >
              Xóa vĩnh viễn
            </Button>
          </>
        }
      >
        <Input
          type="password"
          label="Mật khẩu xác nhận"
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
        />
      </Dialog>
    </div>
  );
}
