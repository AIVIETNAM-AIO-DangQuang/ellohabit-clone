"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, Ban, History, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StatCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createQuitTrackerApi,
  deleteQuitTrackerApi,
  listQuitTrackersApi,
  logQuitRelapseApi,
  type QuitTracker,
} from "@/features/quit/api";
import {
  formatDurationHuman,
  QuitElapsedClock,
} from "@/features/quit/components/QuitElapsedClock";
import { HABIT_SWATCHES, resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";

export default function QuitTrackerPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();
  const qc = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [startDateTime, setStartDateTime] = useState("");
  const [color, setColor] = useState("coral");

  const [relapseTarget, setRelapseTarget] = useState<QuitTracker | null>(null);
  const [relapseNote, setRelapseNote] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<QuitTracker | null>(null);

  const trackersQuery = useQuery({
    queryKey: ["quit-trackers"],
    queryFn: listQuitTrackersApi,
  });

  const createTracker = useMutation({
    mutationFn: createQuitTrackerApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["quit-trackers"] }),
  });
  const logRelapse = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string | null }) =>
      logQuitRelapseApi(id, { note }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["quit-trackers"] }),
  });
  const deleteTracker = useMutation({
    mutationFn: deleteQuitTrackerApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["quit-trackers"] }),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: "Vui lòng nhập tên mục tiêu từ bỏ", variant: "warning" });
      return;
    }
    try {
      await createTracker.mutateAsync({
        name: name.trim(),
        reason: reason.trim() || null,
        color,
        quit_start_at: startDateTime ? new Date(startDateTime).toISOString() : undefined,
      });
      setCreateOpen(false);
      setName("");
      setReason("");
      setStartDateTime("");
      toast({ title: "Đã thiết lập mục tiêu từ bỏ mới", variant: "success" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể tạo mục tiêu từ bỏ",
        variant: "error",
      });
    }
  };

  const handleRelapse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!relapseTarget) return;
    try {
      await logRelapse.mutateAsync({
        id: relapseTarget.id,
        note: relapseNote.trim() || null,
      });
      setRelapseTarget(null);
      setRelapseNote("");
      toast({
        title: "Đã ghi nhận tái phát và lưu lịch sử chuỗi cũ",
        description: "Đồng hồ đã bắt đầu lại — mỗi lần đứng dậy là một bước tiến mới!",
        variant: "info",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể ghi nhận tái phát",
        variant: "error",
      });
    }
  };

  const trackers = trackersQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Theo dõi từ bỏ (Quit Tracker)</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Theo dõi thời gian đã từ bỏ, cột mốc đạt được và lưu giữ toàn bộ lịch sử tái phát.
          </p>
        </div>
        <Button variant="brand" size="md" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Thiết lập mục tiêu từ bỏ</span>
        </Button>
      </div>

      {trackersQuery.isLoading ? (
        <div className="space-y-3">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      ) : trackersQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách mục tiêu từ bỏ."
          onRetry={() => trackersQuery.refetch()}
        />
      ) : trackers.length === 0 ? (
        <EmptyState
          icon={<Ban className="h-6 w-6" aria-hidden="true" />}
          title="Chưa có mục tiêu từ bỏ nào"
          description="Bắt đầu đếm thời gian từ bỏ các thói quen xấu (thuốc lá, đồ ngọt, lướt mạng quá đà...) và chinh phục 14 cột mốc."
          actionLabel="Tạo mục tiêu từ bỏ đầu tiên"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {trackers.map((tracker) => {
            const colors = resolveHabitColors(tracker.color, isDark);
            const nextPct = Math.round(tracker.next_milestone_progress_ratio * 100);
            return (
              <Card key={tracker.id} className="overflow-hidden">
                <CardHeader
                  className="flex flex-row flex-wrap items-start justify-between gap-3"
                  style={{ backgroundColor: colors.bg, color: colors.fg }}
                >
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Ban className="h-5 w-5" aria-hidden="true" />
                      <span>{tracker.name}</span>
                    </CardTitle>
                    {tracker.reason && (
                      <p className="mt-1 text-xs opacity-90">Lý do: {tracker.reason}</p>
                    )}
                    <p className="mt-1 text-xs opacity-80">
                      Bắt đầu: {new Date(tracker.quit_start_at).toLocaleString("vi-VN")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setRelapseTarget(tracker);
                        setRelapseNote("");
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ghi nhận tái phát</span>
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      aria-label={`Xóa mục tiêu từ bỏ ${tracker.name}`}
                      onClick={() => setDeleteTarget(tracker)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  {/* Live Elapsed Clock & Longest Streak */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] bg-[var(--surface-subtle)]/50 p-4">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-secondary)]">
                        Thời gian đã từ bỏ liên tục
                      </p>
                      <QuitElapsedClock
                        quitStartAtIso={tracker.quit_start_at}
                        className="mt-1 block text-2xl font-bold tabular-nums text-[var(--text-primary)] sm:text-3xl"
                      />
                    </div>
                    <div className="text-right">
                      <p className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                        <Award className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                        Kỷ lục dài nhất
                      </p>
                      <p className="mt-0.5 text-sm font-bold tabular-nums">
                        {formatDurationHuman(tracker.longest_streak_sec)}
                      </p>
                    </div>
                  </div>

                  {/* Next Milestone Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)]">
                        Cột mốc tiếp theo: <strong>{tracker.next_milestone_label}</strong> (
                        {tracker.achieved_milestones_count}/{tracker.milestones.length} cột mốc)
                      </span>
                      <span className="font-semibold tabular-nums">{nextPct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                      <div
                        className="h-full rounded-full transition-[width]"
                        style={{ width: `${nextPct}%`, backgroundColor: colors.bg }}
                      />
                    </div>
                  </div>

                  {/* Milestones Grid */}
                  <div className="flex flex-wrap gap-1.5">
                    {tracker.milestones.map((m) => (
                      <Badge
                        key={m.label}
                        variant={m.achieved ? "success" : "outline"}
                        className={!m.achieved ? "opacity-60" : undefined}
                      >
                        {m.achieved ? "✓ " : ""}
                        {m.label}
                      </Badge>
                    ))}
                  </div>

                  {/* Relapse History */}
                  {tracker.relapses.length > 0 && (
                    <div className="border-t border-[var(--border-subtle)] pt-3">
                      <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                        <History className="h-3.5 w-3.5" aria-hidden="true" />
                        Lịch sử tái phát ({tracker.relapses.length})
                      </p>
                      <ul className="space-y-1.5">
                        {tracker.relapses.map((r) => (
                          <li
                            key={r.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-xs"
                          >
                            <div>
                              <span className="font-semibold tabular-nums">
                                Chuỗi đạt: {formatDurationHuman(r.streak_duration_sec)}
                              </span>
                              {r.note && (
                                <span className="ml-2 text-[var(--text-secondary)]">— {r.note}</span>
                              )}
                            </div>
                            <span className="tabular-nums text-[var(--text-tertiary)]">
                              {new Date(r.relapsed_at).toLocaleString("vi-VN")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Quit Tracker Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Thiết lập mục tiêu từ bỏ mới"
        description="Chọn thói quen bạn muốn từ bỏ và thời điểm bắt đầu."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleCreate} isLoading={createTracker.isPending}>
              Bắt đầu theo dõi
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Tên mục tiêu từ bỏ"
            placeholder="Ví dụ: Bỏ thuốc lá, Không uống trà sữa..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Textarea
            label="Lý do / Động lực (tùy chọn)"
            rows={2}
            placeholder="Lời nhắc nhở bản thân mỗi khi muốn bỏ cuộc..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <Input
            type="datetime-local"
            label="Thời điểm bắt đầu (để trống = ngay bây giờ)"
            value={startDateTime}
            onChange={(e) => setStartDateTime(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {HABIT_SWATCHES.slice(0, 12).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Màu ${s.label}`}
                onClick={() => setColor(s.id)}
                className={cn(
                  "h-7 w-7 rounded-full border-2",
                  color === s.id ? "scale-110 border-[var(--text-primary)]" : "border-transparent",
                )}
                style={{ backgroundColor: isDark ? s.darkBg : s.lightBg }}
              />
            ))}
          </div>
        </form>
      </Dialog>

      {/* Log Relapse Dialog */}
      <Dialog
        open={Boolean(relapseTarget)}
        onClose={() => setRelapseTarget(null)}
        title={`Ghi nhận tái phát: ${relapseTarget?.name ?? ""}`}
        description="Chuỗi trước đó sẽ được lưu vào lịch sử bất biến và kỷ lục dài nhất vẫn được giữ nguyên."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRelapseTarget(null)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleRelapse} isLoading={logRelapse.isPending}>
              Xác nhận đặt lại đồng hồ
            </Button>
          </>
        }
      >
        <form onSubmit={handleRelapse} className="space-y-3">
          <Textarea
            label="Ghi chú nguyên nhân / bài học rút ra (tùy chọn)"
            rows={3}
            placeholder="Điều gì đã kích hoạt lần tái phát này?"
            value={relapseNote}
            onChange={(e) => setRelapseNote(e.target.value)}
          />
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteTracker.mutateAsync(deleteTarget.id);
          toast({ title: `Đã xóa "${deleteTarget.name}"`, variant: "info" });
          setDeleteTarget(null);
        }}
        title={`Xóa mục tiêu từ bỏ "${deleteTarget?.name ?? ""}"?`}
        description="Toàn bộ lịch sử tái phát của mục tiêu này sẽ bị xóa vĩnh viễn."
        confirmLabel="Xóa"
        destructive
        isLoading={deleteTracker.isPending}
      />
    </div>
  );
}
