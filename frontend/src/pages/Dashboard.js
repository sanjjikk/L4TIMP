import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ pubs: 0, sources: 0, users: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/publications?limit=100'),
      api.get('/sources'),
      user?.role === 'admin' ? api.get('/users') : Promise.resolve({ data: [] }),
    ])
      .then(([p, s, u]) => {
        setCounts({
          pubs: (p.data || []).length,
          sources: (s.data || []).length,
          users: (u.data || []).length,
        });
      })
      .catch(() => {});
  }, [user?.role]);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={styles.heading}>Сводка мониторинга и верификации</h2>
        <p style={styles.sub}>Добро пожаловать, {user?.username} ({user?.role})</p>

        <div style={styles.cards}>
          <div style={styles.statCard}>
            <h3 style={styles.metric}>{counts.pubs}</h3>
            <p style={styles.metricLabel}>Публикаций</p>
          </div>
          <div style={styles.statCard}>
            <h3 style={styles.metric}>{counts.sources}</h3>
            <p style={styles.metricLabel}>Источников СМИ</p>
          </div>
          {user?.role === 'admin' && (
            <div style={styles.statCard}>
              <h3 style={styles.metric}>{counts.users}</h3>
              <p style={styles.metricLabel}>Пользователей</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh', color: '#111827' },
  content: { padding: '2rem', maxWidth: '1180px', margin: '0 auto' },
  heading: { margin: '0 0 0.25rem 0', fontSize: '1.45rem', color: '#111827' },
  sub: { margin: '0 0 1.25rem 0', color: '#4B5563', fontSize: '0.95rem' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' },
  statCard: {
    background: '#FFFFFF',
    padding: '1.5rem',
    borderRadius: '10px',
    border: '1px solid #DCE3DF',
    boxShadow: '0 1px 4px rgba(17, 24, 39, 0.04)',
    textAlign: 'center',
  },
  metric: { margin: 0, fontSize: '2.1rem', color: '#0F766E' },
  metricLabel: { margin: '0.35rem 0 0 0', color: '#4B5563', fontSize: '0.92rem' },
};
