"use client";

import { useEffect, useState, useCallback } from "react";
import TaskItem from "./TaskItem";
import AddTaskForm from "./AddTaskForm";

interface Task {
  id: string;
  date: string;
  content: string;
  completed: boolean;
}

interface TaskPanelProps {
  selectedDate: string;
  onTasksChange: () => void;
}

function formatDateLabel(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / 86400000);

  const label = date.toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  if (diff === 0) return `오늘 · ${label}`;
  if (diff === 1) return `내일 · ${label}`;
  if (diff === -1) return `어제 · ${label}`;
  return label;
}

function addDays(dateStr: string, n: number) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d + n);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function TaskPanel({ selectedDate, onTasksChange }: TaskPanelProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tasks?date=${selectedDate}`);
      const data = await res.json();
      setTasks(data);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAdd = async (content: string) => {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: selectedDate, content }),
    });
    if (res.ok) {
      await fetchTasks();
      onTasksChange();
    }
  };

  const handleToggle = async (id: string, completed: boolean) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    if (res.ok) {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed } : t))
      );
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      onTasksChange();
    }
  };

  const handlePostpone = async (id: string) => {
    const tomorrow = addDays(selectedDate, 1);
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: tomorrow }),
    });
    if (res.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      onTasksChange();
    }
  };

  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="flex flex-col h-full">
      {/* Date header */}
      <div className="px-3 mb-4">
        <h3 className="text-lg font-semibold">{formatDateLabel(selectedDate)}</h3>
        <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-0.5">
          {pending.length > 0
            ? `${pending.length}개 남음`
            : tasks.length === 0
            ? "할 일이 없습니다"
            : "모두 완료!"}
        </p>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto">
        {loading && tasks.length === 0 ? (
          <div className="px-3 py-8 text-center text-sm text-neutral-400">불러오는 중...</div>
        ) : (
          <>
            {pending.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onPostpone={handlePostpone}
              />
            ))}

            {done.length > 0 && (
              <>
                {pending.length > 0 && (
                  <div className="mx-3 my-2 border-t border-neutral-200 dark:border-neutral-800" />
                )}
                {done.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onPostpone={handlePostpone}
                  />
                ))}
              </>
            )}
          </>
        )}
      </div>

      {/* Add task form */}
      <div className="border-t border-neutral-200 dark:border-neutral-800 mt-2">
        <AddTaskForm onAdd={handleAdd} />
      </div>
    </div>
  );
}
