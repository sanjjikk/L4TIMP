import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const TRUST_BADGES = {
  trusted: { bg: '#DCFCE7', color: '#166534' },
  neutral: { bg: '#E5E7EB', color: '#374151' },
  suspicious: { bg: '#FEE2E2', color: '#991B1B' },
};

export default function Sources() {
  const [sources, setSources] = useState([]);
  const [form, setForm] = useState({ name: '', url: '', trust_level: 'neutral' });

  const fetchSources = () =>
    api.get('/sources').then((res) => setSources(res.data || []));

  useEffect(() => { fetchSources(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sources', form);
      toast.success('Источник добавлен');
      setForm({ name: '', url: '', trust_level: 'neutral' });
      fetchSources();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Ошибка добавления');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить источник СМИ?')) return;
    try {
      await api.delete(`/sources/${id}`);
      fetchSources();
    } catch { toast.error('Ошибка удаления'); }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={{ marginTop: 0, color: '#111827' }}>Источники СМИ</h2>
        <form onSubmit={handleCreate} style={styles.form}>
          <input
            style={styles.input}
            placeholder="Название СМИ"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            style={styles.input}
            placeholder="URL (https://...)"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
          />
          <select
            style={styles.input}
            value={form.trust_level}
            onChange={(e) => setForm({ ...form, trust_level: e.target.value })}
          >
            <option value="trusted">trusted (Доверенный)</option>
            <option value="neutral">neutral (Нейтральный)</option>
            <option value="suspicious">suspicious (Подозрительный)</option>
          </select>
          <button style={styles.btn} type="submit">Добавить источник</button>
        </form>

        <table>
          <thead><tr><th>Название</th><th>URL</th><th>Уровень доверия</th><th>Действия</th></tr></thead>
          <tbody>
            {sources.map((s) => {
              const badge = TRUST_BADGES[s.trust_level] || TRUST_BADGES.neutral;
              return (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td><a href={s.url} target="_blank" rel="noreferrer">{s.url}</a></td>
                  <td>
                    <span style={{ ...styles.badge, background: badge.bg, color: badge.color }}>
                      {s.trust_level}
                    </span>
                  </td>
                  <td><button onClick={() => handleDelete(s.id)} style={styles.delBtn}>Удалить</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh' },
  content: { padding: '2rem', maxWidth: '1180px', margin: '0 auto' },
  form: { display: 'flex', gap: '0.6rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  input: { padding: '0.5rem 0.7rem', border: '1px solid #CBD5E1', borderRadius: '6px', background: '#FFFFFF', color: '#111827' },
  btn: { padding: '0.5rem 1.1rem', background: '#0F766E', color: '#FFFFFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 },
  badge: { padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 },
  delBtn: { background: '#FEE2E2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: 500 },
};
