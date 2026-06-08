"use client";

interface Task {
  id: string;
  date: string;
  content: string;
  completed: boolean;
}

interface TaskItemProps {
  task: Task;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onPostpone: (id: string) => void;
}

export default function TaskItem({ task, onToggle, onDelete, onPostpone }: TaskItemProps) {
  return (
    <div
      className={`
        group flex items-start gap-3 px-3 py-2.5 rounded-lg
        transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800
      `}
    >
      {/* Complete checkbox */}
      <button
        onClick={() => onToggle(task.id, !task.completed)}
        className={`
          mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors
          ${task.completed
            ? "bg-neutral-400 border-neutral-400 dark:bg-neutral-600 dark:border-neutral-600"
            : "border-neutral-300 dark:border-neutral-600 hover:border-neutral-500 dark:hover:border-neutral-400"
          }
        `}
        aria-label={task.completed ? "완료 취소" : "완료"}
      >
        {task.completed && (
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Content */}
      <span
        className={`
          flex-1 text-sm leading-relaxed break-words
          ${task.completed ? "line-through text-neutral-400 dark:text-neutral-600" : ""}
        `}
      >
        {task.content}
      </span>

      {/* Action buttons — visible on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={() => onPostpone(task.id)}
          title="내일로 미루기"
          className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(task.id)}
          title="삭제"
          className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-400 hover:text-red-500 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
