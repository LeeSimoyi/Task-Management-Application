import { CalendarDays, LogOut, Mail, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const joined = new Date(user.createdAt.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p className="muted">Your account details.</p>
        </div>
      </div>

      <section className="panel profile-card">
        <span className="avatar avatar-lg">{initials}</span>
        <h2>{user.fullName}</h2>
        <dl className="info-list">
          <div><dt><User size={18} /> Full name</dt><dd>{user.fullName}</dd></div>
          <div><dt><Mail size={18} /> Email address</dt><dd>{user.email}</dd></div>
          <div><dt><CalendarDays size={18} /> Member since</dt><dd>{joined}</dd></div>
        </dl>
        <button className="btn btn-danger-outline" onClick={() => { logout(); navigate('/login', { replace: true }); }}>
          <LogOut size={18} /> Log out
        </button>
      </section>
    </>
  );
}
