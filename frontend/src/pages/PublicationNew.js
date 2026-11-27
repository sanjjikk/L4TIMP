import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function PublicationNew() {
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', url: '', source_id: '' });

  useEffect(() => {
    api.get('/sources').then((res) => setSources(res.data || []));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content || !form.url || !form.source_id) {
      toast.error('Заполните все поля');
      return;
    }
    try {
      await api.post('/publications', { ...form, source_id: parseInt(form.source_id, 10) });
      toast.success('Публикация добавлена');
      navigate('/publications');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Ошибка создания публикации');
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <div style={styles.card}>
          <h2 style={{ marginTop: 0, color: '#111827' }}>Новая публикация</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              style={styles.input}
              name="title"
              placeholder="Заголовок публикации"
              value={form.title}
              onChange={handleChange}
            />
            <input
              style={styles.input}
              name="url"
              placeholder="Ссылка на первоисточник (https://...)"
              value={form.url}
              onChange={handleChange}
            />
            <select style={styles.input} name="source_id" value={form.source_id} onChange={handleChange}>
              <option value="">Выберите источник СМИ</option>
              {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <textarea
              style={{ ...styles.input, height: '160px' }}
              name="content"
              placeholder="Текст материала..."
              value={form.content}
              onChange={handleChange}
            />
            <button style={styles.btn} type="submit">Сохранить публикацию</button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { background: '#F4F6F5', minHeight: '100vh' },
  content: { padding: '2rem', maxWidth: '680px', margin: '0 auto' },
  card: { background: '#FFFFFF', padding: '1.75rem', borderRadius: '10px', border: '1px solid #DCE3DF' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  input: { padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.95rem', color: '#111827' },
  btn: { padding: '0.7rem', background: '#0F766E', color: '#FFFFFF', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', fontWeight: 600 },
};
