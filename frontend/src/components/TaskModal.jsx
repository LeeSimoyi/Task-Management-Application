import { useState } from 'react';
import { X } from 'lucide-react';
import { taskApi, errorMessage } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from './Spinner.jsx';

// Reusable modal for creating and editing tasks.
export default function TaskModal({ task, onClose, onSaved }) {
  const isEdit = Boolean(task);
  const toast = useToast();
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium',
    dueDate: task?.dueDate || '',
    status: task?.status || 'Pending',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Task title is required.');
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (isEdit) await taskApi.update(task.id, payload);
      else await taskApi.create(payload);
      toast.success(isEdit ? 'Task updated.' : 'Task created.');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal" onSubmit={submit} onMouseDown={(e) => e.stopPropagation()} noValidate>
        <div className="modal-head">
          <h3>{isEdit ? 'Edit task' : 'Add new task'}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <label className="field">
          <span>Title</span>
          <input value={form.title} onChange={set('title')} placeholder="Enter Task Title" maxLength={200} autoFocus />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea value={form.description} onChange={set('description')} placeholder="Enter Task Description" rows={3} />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Priority</span>
            <select value={form.priority} onChange={set('priority')}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
          </label>
          <label className="field">
            <span>Due date</span>
            <input type="date" value={form.dueDate} onChange={set('dueDate')} />
          </label>
        </div>
        {isEdit && (
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>
              <option>Pending</option><option>Completed</option>
            </select>
          </label>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner size={16} />} {isEdit ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </div>
  );
}
