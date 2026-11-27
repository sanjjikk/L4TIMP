import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const STATUS_BADGES = {
  new: { bg: '#E0F2FE', color: '#075985', label: 'new' },
  in_review: { bg: '#FEF3C7', color: '#92400E', label: 'in_review' },
  verified: { bg: '#DCFCE7', color: '#166534', label: 'verified' },
  suspicious: { bg: '#FFEDD5', color: '#9A3412', label: 'suspicious' },
  debunked: { bg: '#FEE2E2', color: '#991B1B', label: 'debunked' },
};

export default function Publications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pubs, setPubs] = useState([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const fetchPubs = () => {
    const params = new URLSearchParams({ page, limit: 10 });
    if (statusFilter) params.append('status', statusFilter);
    if (search) params.append('search', search);
    if (fromDate) params.append('from', fromDate);
    if (toDate) params.append('to', toDate);
    api.get(`/publications?${params}`)
      .then((res) => setPubs(res.data || []))
      .catch(() => toast.error('Ошибка загрузки публикаций'));
  };

  useEffect(() => { fetchPubs(); }, [page, statusFilter, search, fromDate, toDate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить публикацию?')) return;
    try {
      await api.delete(`/publications/${id}`);
      toast.success('Публикация удалена');
      fetchPubs();
    } catch {
      toast.error('Ошибка удаления');
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <div style={styles.header}>
          <h2 style={{ margin: 0, color: '#111827' }}>Реестр публикаций</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              placeholder="Поиск по тексту..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={styles.input}
            />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => { setFromDate(e.target.value); setPage(1); }}
              style={styles.input}
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => { setToDate(e.target.value); setPage(1); }}
              style={styles.input}
            />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              style={styles.input}
            >
              <option value="">Все статусы</option>
              {['new', 'in_review', 'verified', 'suspicious', 'debunked'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {['editor', 'admin'].includes(user?.role) && (
              <button onClick={() => navigate('/publications/new')} style={styles.addBtn}>
                + Добавить
              </button>
            )}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Заголовок</th>
              <th>Статус</th>
              <th>Источник</th>
              <th>Дата</th>
              {user?.role === 'admin' && <th>Действия</th>}
            </tr>
          </thead>
          <tbody>
            {pubs.map((p) => {
              const badge = STATUS_BADGES[p.status] || { bg: '#E5E7EB', color: '#374151', label: p.status };
              return (
                <tr key={p.id}>
                  <td><Link to={`/publications/${p.id}`} style={{ fontWeight: 500 }}>{p.title}</Link></td>
                  <td>
                    <span style={{ ...styles.badge, background: badge.bg, color: badge.color }}>
                      {badge.label}
                    </span>
                  </td>
                  <td>{p.source?.name || p.source_id}</td>
                  <td>{new Date(p.created_at).toLocaleDateString()}</td>
                  {user?.role === 'admin' && (
                    <td>
                      <button onClick={() => handleDelete(p.id)} style={styles.delBtn}>Удалить</button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={styles.pagination}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={styles.pageBtn}
          >
            &larr; Назад
          </button>
          <span style={{ margin: '0 1rem', color: '#4B5563' }}>Страница {page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={pubs.length < 10}
            style={styles.pageBtn}
          >
            Вперёд &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh' },
  content: { padding: '2rem', maxWidth: '1180px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' },
  input: { padding: '0.45rem 0.65rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#111827' },
  addBtn: { padding: '0.45rem 1rem', background: '#0F766E', color: '#FFFFFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 },
  badge: { padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, display: 'inline-block' },
  delBtn: { background: '#FEE2E2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: 500 },
  pagination: { marginTop: '1.25rem', textAlign: 'center' },
  pageBtn: { padding: '0.4rem 0.85rem', background: '#FFFFFF', border: '1px solid #DCE3DF', borderRadius: '6px', cursor: 'pointer', color: '#111827' },
};
