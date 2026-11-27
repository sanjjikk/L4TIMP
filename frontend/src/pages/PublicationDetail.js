import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const STATUSES = ['new', 'in_review', 'verified', 'suspicious', 'debunked'];

const STATUS_BADGES = {
  new: { bg: '#E0F2FE', color: '#075985' },
  in_review: { bg: '#FEF3C7', color: '#92400E' },
  verified: { bg: '#DCFCE7', color: '#166534' },
  suspicious: { bg: '#FFEDD5', color: '#9A3412' },
  debunked: { bg: '#FEE2E2', color: '#991B1B' },
};

export default function PublicationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pub, setPub] = useState(null);
  const [logs, setLogs] = useState([]);
  const [comment, setComment] = useState('');

  const loadData = () => {
    api.get(`/publications/${id}`)
      .then((res) => setPub(res.data))
      .catch(() => { toast.error('Публикация не найдена'); navigate('/publications'); });

    if (['verifier', 'admin'].includes(user?.role)) {
      api.get(`/publications/${id}/log`)
        .then((res) => setLogs(res.data || []))
        .catch(() => {});
    }
  };

  useEffect(() => { loadData(); }, [id]);

  const changeStatus = async (status) => {
    try {
      await api.patch(`/publications/${id}/status`, { status, comment });
      setComment('');
      toast.success('Статус обновлён и записан в журнал');
      loadData();
    } catch {
      toast.error('Не удалось обновить статус');
    }
  };

  if (!pub) return <div style={{ padding: '2rem' }}>Загрузка...</div>;
  const badge = STATUS_BADGES[pub.status] || { bg: '#E5E7EB', color: '#374151' };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <button onClick={() => navigate('/publications')} style={styles.back}>&larr; К списку публикаций</button>

        <div style={styles.articleCard}>
          <div style={{ marginBottom: '0.75rem' }}>
            <span style={{ ...styles.badge, background: badge.bg, color: badge.color }}>{pub.status}</span>
          </div>
          <h2 style={{ margin: '0 0 0.75rem 0', color: '#111827' }}>{pub.title}</h2>
          <div style={styles.meta}>
            <span><b>Источник:</b> {pub.source?.name || pub.source_id}</span>
            <span><b>Добавлено:</b> {new Date(pub.created_at).toLocaleString()}</span>
            <span><b>Первоисточник:</b> <a href={pub.url} target="_blank" rel="noreferrer">{pub.url}</a></span>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid #DCE3DF', margin: '1rem 0' }} />
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: 0 }}>{pub.content}</p>
        </div>

        {['verifier', 'admin'].includes(user?.role) && (
          <div style={styles.verifyBox}>
            <b style={{ color: '#111827' }}>Верификация публикации:</b>
            <textarea
              placeholder="Комментарий верификатора (обоснование вердикта)..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={styles.textarea}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => changeStatus(s)}
                  style={{
                    ...styles.statusBtn,
                    background: s === pub.status ? '#0F766E' : '#FFFFFF',
                    color: s === pub.status ? '#FFFFFF' : '#111827',
                    borderColor: s === pub.status ? '#0F766E' : '#CBD5E1',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {['verifier', 'admin'].includes(user?.role) && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ color: '#111827' }}>Журнал верификации</h3>
            <table>
              <thead>
                <tr><th>Дата</th><th>Пользователь</th><th>Действие</th><th>Статус</th><th>Комментарий</th></tr>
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
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh' },
  content: { padding: '2rem', maxWidth: '960px', margin: '0 auto' },
  back: { background: '#FFFFFF', border: '1px solid #DCE3DF', padding: '0.45rem 1rem', borderRadius: '6px', cursor: 'pointer', marginBottom: '1rem', color: '#111827' },
  articleCard: { background: '#FFFFFF', padding: '1.5rem', borderRadius: '10px', border: '1px solid #DCE3DF' },
  badge: { padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 },
  meta: { display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.9rem', color: '#4B5563' },
  verifyBox: { marginTop: '1.5rem', padding: '1.25rem', background: '#FFFFFF', border: '1px solid #DCE3DF', borderRadius: '10px' },
  textarea: { display: 'block', width: '100%', minHeight: '75px', marginTop: '0.6rem', padding: '0.6rem', border: '1px solid #CBD5E1', borderRadius: '6px' },
  statusBtn: { padding: '0.45rem 0.9rem', border: '1px solid #CBD5E1', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 },
};
