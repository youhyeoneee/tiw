"use client";

import { useState, useRef } from "react";

interface AddTaskFormProps {
  onAdd: (content: string) => Promise<void>;
}

export default function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    try {
      await onAdd(trimmed);
      setValue("");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 px-3 py-2">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="할 일 추가..."
        disabled={loading}
        className="
          flex-1 bg-transparent text-sm outline-none
          placeholder:text-neutral-400 dark:placeholder:text-neutral-600
          disabled:opacity-50
        "
      />
      <button
        type="submit"
        disabled={!value.trim() || loading}
        className="
          p-1.5 rounded-full bg-foreground text-background
          disabled:opacity-30 hover:opacity-80 transition-opacity
          flex-shrink-0
        "
        aria-label="추가"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </form>
  );
}
