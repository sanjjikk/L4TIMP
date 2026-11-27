import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) {
      toast.error('Заполните все поля');
      return;
    }
    try {
      await register(form.username, form.email, form.password);
      toast.success('Регистрация выполнена! Выполните вход.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Ошибка регистрации');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.topAccent} />
        <h2 style={styles.title}>Регистрация</h2>
        <p style={styles.subtitle}>Создание учётной записи сотрудника</p>
        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            name="username"
            placeholder="Имя пользователя (от 3 символов)"
            value={form.username}
            onChange={handleChange}
          />
          <input
            style={styles.input}
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
          <input
            style={styles.input}
            name="password"
            type="password"
            placeholder="Пароль (от 8 символов)"
            value={form.password}
            onChange={handleChange}
          />
          <button style={styles.btn} type="submit">Зарегистрироваться</button>
        </form>
        <p style={styles.footer}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#F4F6F5',
    padding: '1rem',
  },
  card: {
    background: '#FFFFFF',
    padding: '2rem',
    borderRadius: '10px',
    border: '1px solid #DCE3DF',
    boxShadow: '0 4px 16px rgba(17, 24, 39, 0.06)',
    width: '100%',
    maxWidth: '380px',
    position: 'relative',
    overflow: 'hidden',
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: '#0F766E',
  },
  title: { margin: '0.25rem 0 0.25rem 0', color: '#111827', fontSize: '1.35rem' },
  subtitle: { margin: '0 0 1.5rem 0', color: '#4B5563', fontSize: '0.88rem' },
  input: {
    display: 'block',
    width: '100%',
    marginBottom: '1rem',
    padding: '0.65rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    fontSize: '0.95rem',
    color: '#111827',
  },
  btn: {
    width: '100%',
    padding: '0.7rem',
    background: '#0F766E',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.98rem',
    fontWeight: 600,
  },
  footer: { marginTop: '1.25rem', marginBottom: 0, textAlign: 'center', fontSize: '0.9rem', color: '#4B5563' },
};
