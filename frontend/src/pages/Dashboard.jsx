import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, ListTodo, Plus, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { dashboardApi, errorMessage, taskApi } from '../services/api.js';
import StatCard from '../components/StatCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import Spinner from '../components/Spinner.jsx';
import { PriorityBadge, StatusBadge, formatDate } from '../components/TaskCard.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, t] = await Promise.all([dashboardApi.stats(), taskApi.list({ limit: 5 })]);
      setStats(s.data);
      setRecent(t.data.tasks);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { load(); }, [load]);

  const firstName = user.fullName.split(' ')[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Welcome back, {firstName}</h1>
          <p className="muted">Here is where your tasks stand today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Quick add task</button>
      </div>

      {loading ? (
        <div className="center-block"><Spinner size={28} /></div>
      ) : (
        <>
          <section className="stats-grid">
            <StatCard label="Total tasks" value={stats?.total ?? 0} icon={ListTodo} tone="blue" />
            <StatCard label="Pending tasks" value={stats?.pending ?? 0} icon={Clock} tone="amber" />
            <StatCard label="Completed tasks" value={stats?.completed ?? 0} icon={CheckCircle2} tone="green" />
            <StatCard label="Overdue tasks" value={stats?.overdue ?? 0} icon={AlertCircle} tone="red" />
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Recent tasks</h2>
              <Link to="/tasks" className="link">View all tasks</Link>
            </div>
            {recent.length === 0 ? (
              <div className="empty">
                <ClipboardList size={40} />
                <h3>No tasks yet</h3>
                <p className="muted">Add your first task to start tracking your work.</p>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Add task</button>
              </div>
            ) : (
              <ul className="recent-list">
                {recent.map((t) => (
                  <li key={t.id}>
                    <div className="recent-main">
                      <strong className={t.status === 'Completed' ? 'struck' : ''}>{t.title}</strong>
                      <small className="muted">Due {formatDate(t.dueDate)}</small>
                    </div>
                    <div className="recent-badges"><StatusBadge task={t} /><PriorityBadge priority={t.priority} /></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {showModal && <TaskModal onClose={() => setShowModal(false)} onSaved={() => { setShowModal(false); load(); }} />}
    </>
  );
}
