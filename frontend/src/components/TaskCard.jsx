import { CalendarDays, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';

export const formatDate = (d) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date';

export function StatusBadge({ task }) {
  if (task.status === 'Completed') return <span className="badge badge-done">Completed</span>;
  if (task.isOverdue) return <span className="badge badge-overdue">Overdue</span>;
  return <span className="badge badge-pending">Pending</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge-${priority.toLowerCase()}`}>{priority}</span>;
}

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const done = task.status === 'Completed';
  return (
    <article className={`task-card ${done ? 'is-done' : ''}`}>
      <button
        className={`check-btn ${done ? 'checked' : ''}`}
        onClick={() => onToggle(task)}
        aria-label={done ? 'Mark as pending' : 'Mark as completed'}
        title={done ? 'Mark as pending' : 'Mark as completed'}
      >
        {done ? <CheckCircle2 size={24} /> : <Circle size={24} />}
      </button>
      <div className="task-body">
        <h4 className="task-title">{task.title}</h4>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <StatusBadge task={task} />
          <PriorityBadge priority={task.priority} />
          <span className={`due ${task.isOverdue ? 'due-overdue' : ''}`}><CalendarDays size={14} /> {formatDate(task.dueDate)}</span>
        </div>
      </div>
      <div className="task-actions">
        <button className="icon-btn" onClick={() => onEdit(task)} aria-label="Edit task" title="Edit"><Pencil size={18} /></button>
        <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label="Delete task" title="Delete"><Trash2 size={18} /></button>
      </div>
    </article>
  );
}
