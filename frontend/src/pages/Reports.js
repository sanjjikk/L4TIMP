import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Reports() {
  const [sourcesReport, setSourcesReport] = useState([]);
  const [activityReport, setActivityReport] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/reports/sources'),
      api.get('/reports/activity'),
      api.get('/log'),
    ])
      .then(([s, a, l]) => {
        setSourcesReport(s.data || []);
        setActivityReport(a.data || []);
        setLogs(l.data || []);
      })
      .catch(() => toast.error('Ошибка загрузки отчётов'));
  }, []);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={{ marginTop: 0, color: '#111827' }}>Аналитические отчёты и аудит</h2>

        <h3 style={styles.sectionTitle}>Отчёт по источникам СМИ</h3>
        <table>
          <thead>
            <tr><th>Источник</th><th>Доверие</th><th>Всего</th><th>Подтверждено</th><th>Сомнительно</th><th>Опровергнуто</th></tr>
          </thead>
          <tbody>
            {sourcesReport.map((r) => (
              <tr key={r.source_id}>
                <td style={{ fontWeight: 500 }}>{r.name}</td>
                <td>{r.trust_level}</td>
                <td><b>{r.total}</b></td>
                <td style={{ color: '#166534', fontWeight: 600 }}>{r.verified}</td>
                <td style={{ color: '#9A3412', fontWeight: 600 }}>{r.suspicious}</td>
                <td style={{ color: '#991B1B', fontWeight: 600 }}>{r.debunked}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 style={styles.sectionTitle}>Отчёт по активности пользователей</h3>
        <table>
          <thead>
            <tr><th>Пользователь</th><th>Роль</th><th>Количество действий</th></tr>
          </thead>
          <tbody>
            {activityReport.map((a) => (
              <tr key={a.user_id}>
                <td style={{ fontWeight: 500 }}>{a.username}</td>
                <td>{a.role}</td>
                <td><b>{a.actions_count}</b></td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 style={styles.sectionTitle}>Общий журнал действий</h3>
        <table>
          <thead>
            <tr><th>Время</th><th>Пользователь</th><th>Действие</th><th>Переход статуса</th><th>Комментарий</th></tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td>{new Date(l.created_at).toLocaleString()}</td>
                <td>{l.user?.username || l.user_id}</td>
                <td>{l.action}</td>
                <td>{l.old_status ? `${l.old_status} -> ${l.new_status}` : l.new_status}</td>
                <td>{l.comment || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh' },
  content: { padding: '2rem', maxWidth: '1180px', margin: '0 auto' },
  sectionTitle: { marginTop: '2rem', marginBottom: '0.75rem', color: '#111827' },
};
