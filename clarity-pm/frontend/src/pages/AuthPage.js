import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import s from './AuthPage.module.css';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div className={s.page}>
      <div className={s.card}>
        <div className={s.logo}>🗂️</div>
        <h1 className={s.title}>Clarity PM</h1>
        <p className={s.sub}>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</p>
        <form onSubmit={handle} className={s.form}>
          {mode === 'register' && (
            <input className={s.input} placeholder="Full name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          )}
          <input className={s.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input className={s.input} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          {error && <p className={s.error}>{error}</p>}
          <button className={s.btn} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p className={s.toggle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button className={s.link} onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Register' : 'Sign in'}
          </button>
        </p>
        {mode === 'login' && (
          <p className={s.demo}>Demo: <strong>alex@demo.com</strong> / <strong>password123</strong></p>
        )}
      </div>
    </div>
  );
}
