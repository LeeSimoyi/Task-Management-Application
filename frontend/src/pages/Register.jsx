import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi, errorMessage } from '../services/api.js';
import Logo from '../components/Logo.jsx';
import Spinner from '../components/Spinner.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = 'Enter your full name (at least 2 characters).';
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match.';
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      await authApi.register({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <Logo />
        <h1>Create your account</h1>
        <p className="muted">Start organising your tasks in a minute.</p>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <label className="field">
          <span>Full name</span>
          <div className="input-wrap"><User size={18} /><input value={form.fullName} onChange={set('fullName')} placeholder="Enter Your Full Name" autoComplete="name" /></div>
          {errors.fullName && <small className="field-error">{errors.fullName}</small>}
        </label>
        <label className="field">
          <span>Email address</span>
          <div className="input-wrap"><Mail size={18} /><input type="email" value={form.email} onChange={set('email')} placeholder="Enter Your Email Address" autoComplete="email" /></div>
          {errors.email && <small className="field-error">{errors.email}</small>}
        </label>
        <label className="field">
          <span>Password</span>
          <div className="input-wrap">
            <Lock size={18} />
            <input type={show ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="Enter Your Password" autoComplete="new-password" />
            <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <small className="field-error">{errors.password}</small>}
        </label>
        <label className="field">
          <span>Confirm password</span>
          <div className="input-wrap"><Lock size={18} /><input type={show ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} placeholder="Confirm Your Password" autoComplete="new-password" /></div>
          {errors.confirm && <small className="field-error">{errors.confirm}</small>}
        </label>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? <Spinner size={18} /> : <UserPlus size={18} />} Create account
        </button>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
