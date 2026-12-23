"use client";

import { Bold, Italic, Link2, List, Quote, Underline } from "lucide-react";
import { useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Viết suy nghĩ, cảm nhận hoặc bài học hôm nay...",
}: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const wrapSelection = (before: string, after: string, fallbackText = "văn bản") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallbackText;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      {/* Formatting Toolbar */}
      <div
        role="toolbar"
        aria-label="Thanh định dạng văn bản phong phú"
        className="flex flex-wrap items-center gap-1 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 px-2 py-1.5"
      >
        <button
          type="button"
          title="In đậm"
          aria-label="In đậm"
          onClick={() => wrapSelection("<strong>", "</strong>", "chữ đậm")}
          className="rounded p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <Bold className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          title="In nghiêng"
          aria-label="In nghiêng"
          onClick={() => wrapSelection("<em>", "</em>", "chữ nghiêng")}
          className="rounded p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <Italic className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          title="Gạch chân"
          aria-label="Gạch chân"
          onClick={() => wrapSelection("<u>", "</u>", "gạch chân")}
          className="rounded p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <Underline className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          title="Danh sách gạch đầu dòng"
          aria-label="Danh sách"
          onClick={() => wrapSelection("<ul><li>", "</li></ul>", "Mục mới")}
          className="rounded p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <List className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          title="Trích dẫn"
          aria-label="Trích dẫn"
          onClick={() => wrapSelection("<blockquote>", "</blockquote>", "Trích dẫn")}
          className="rounded p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <Quote className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          title="Chèn liên kết"
          aria-label="Chèn liên kết"
          onClick={() => wrapSelection('<a href="https://example.com">', "</a>", "liên kết")}
          className="rounded p-1.5 text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
        >
          <Link2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <textarea
        ref={textareaRef}
        rows={6}
        aria-label="Nội dung nhật ký"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y bg-transparent p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
      />
    </div>
  );
}
