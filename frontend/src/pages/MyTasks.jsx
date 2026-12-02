import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Plus, Search, SearchX } from 'lucide-react';
import { errorMessage, taskApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Spinner from '../components/Spinner.jsx';

export default function MyTasks() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('');
  const [modal, setModal] = useState(null); // null | 'new' | task
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasFilters = Boolean(search || status || priority);

  const load = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (sort) params.sort = sort;
      const res = await taskApi.list(params);
      setTasks(res.data.tasks);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load tasks.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, priority, sort]);

  // Debounce so we don't hit the API on every keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const toggle = async (task) => {
    try {
      await taskApi.update(task.id, { status: task.status === 'Completed' ? 'Pending' : 'Completed' });
      toast.success(task.status === 'Completed' ? 'Task marked as pending.' : 'Task completed.');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await taskApi.remove(toDelete.id);
      toast.success('Task deleted.');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => { setSearch(''); setStatus(''); setPriority(''); };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My tasks</h1>
          <p className="muted">Search, filter and manage everything you need to do.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={18} /> Add new task</button>
      </div>

      <div className="toolbar">
        <div className="input-wrap search">
          <Search size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks by title" aria-label="Search tasks" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Overdue">Overdue</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">All priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="">Newest first</option>
          <option value="due_asc">Due date: earliest</option>
          <option value="due_desc">Due date: latest</option>
        </select>
        {hasFilters && <button className="btn btn-ghost" onClick={clearFilters}>Show all tasks</button>}
      </div>

      {loading ? (
        <div className="center-block"><Spinner size={28} /></div>
      ) : tasks.length === 0 ? (
        <div className="empty panel">
          {hasFilters ? <SearchX size={40} /> : <ClipboardList size={40} />}
          <h3>{hasFilters ? 'No tasks match your filters' : 'No tasks yet'}</h3>
          <p className="muted">{hasFilters ? 'Try a different search or clear the filters.' : 'Add your first task to get started.'}</p>
          {hasFilters
            ? <button className="btn btn-ghost" onClick={clearFilters}>Show all tasks</button>
            : <button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={18} /> Add task</button>}
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((t) => (
            <TaskCard key={t.id} task={t} onToggle={toggle} onEdit={setModal} onDelete={setToDelete} />
          ))}
        </div>
      )}

      {modal && (
        <TaskModal
          task={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete this task?"
          message={`“${toDelete.title}” will be permanently removed. This cannot be undone.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
