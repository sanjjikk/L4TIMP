import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const STATUS_BADGES = {
  new: { bg: '#E0F2FE', color: '#075985' },
  in_review: { bg: '#FEF3C7', color: '#92400E' },
};

export default function Queue() {
  const [items, setItems] = useState([]);

  const loadQueue = async () => {
    try {
      const [rNew, rReview] = await Promise.all([
        api.get('/publications?status=new&limit=50'),
        api.get('/publications?status=in_review&limit=50'),
      ]);
      setItems([...(rNew.data || []), ...(rReview.data || [])]);
    } catch {
      toast.error('Ошибка загрузки очереди');
    }
  };

  useEffect(() => { loadQueue(); }, []);

  const takeInReview = async (id) => {
    try {
      await api.patch(`/publications/${id}/status`, { status: 'in_review', comment: 'Взято в работу верификатором' });
      toast.success('Публикация взята на проверку');
      loadQueue();
    } catch {
      toast.error('Не удалось обновить статус');
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={{ marginTop: 0, color: '#111827' }}>Очередь верификации (Новые и На проверке)</h2>
        <table>
          <thead>
            <tr><th>Заголовок</th><th>Источник</th><th>Статус</th><th>Дата</th><th>Действие</th></tr>
          </thead>
          <tbody>
            {items.map((p) => {
              const badge = STATUS_BADGES[p.status] || { bg: '#E5E7EB', color: '#374151' };
              return (
                <tr key={p.id}>
                  <td><Link to={`/publications/${p.id}`} style={{ fontWeight: 500 }}>{p.title}</Link></td>
                  <td>{p.source?.name || p.source_id}</td>
                  <td>
                    <span style={{ ...styles.badge, background: badge.bg, color: badge.color }}>
                      {p.status}
                    </span>
                  </td>
                  <td>{new Date(p.created_at).toLocaleString()}</td>
                  <td>
                    {p.status === 'new' ? (
                      <button onClick={() => takeInReview(p.id)} style={styles.btn}>Взять в работу</button>
                    ) : (
                      <Link to={`/publications/${p.id}`} style={{ fontWeight: 500 }}>Вынести вердикт &rarr;</Link>
                    )}
                  </td>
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
  badge: { padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 },
  btn: { background: '#0F766E', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '5px 12px', cursor: 'pointer', fontWeight: 500 },
};
