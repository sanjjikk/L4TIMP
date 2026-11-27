import React from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <div style={styles.card}>
          <h2 style={{ marginTop: 0, color: '#111827' }}>Профиль пользователя</h2>
          <p><b>Логин:</b> {user?.username}</p>
          <p><b>Email:</b> {user?.email}</p>
          <p><b>Роль:</b> {user?.role}</p>
          <p style={{ marginBottom: 0 }}>
            <b>Дата регистрации:</b> {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh' },
  content: { display: 'flex', justifyContent: 'center', padding: '2.5rem 1rem' },
  card: {
    background: '#FFFFFF',
    padding: '2rem',
    borderRadius: '10px',
    border: '1px solid #DCE3DF',
    boxShadow: '0 2px 8px rgba(17, 24, 39, 0.05)',
    minWidth: '340px',
    color: '#111827',
  },
};
