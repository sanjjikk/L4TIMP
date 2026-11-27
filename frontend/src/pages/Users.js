import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Users() {
  const [users, setUsers] = useState([]);

  const fetchUsers = () =>
    api.get('/users').then((res) => setUsers(res.data || []));

  useEffect(() => { fetchUsers(); }, []);

  const changeRole = async (id, role) => {
    try {
      await api.put(`/users/${id}`, { role, is_active: true });
      toast.success('Роль пользователя обновлена');
      fetchUsers();
    } catch { toast.error('Ошибка обновления роли'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Удалить учётную запись?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch { toast.error('Ошибка удаления'); }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={{ marginTop: 0, color: '#111827' }}>Пользователи системы</h2>
        <table>
          <thead><tr><th>Логин</th><th>Email</th><th>Роль</th><th>Статус</th><th>Действия</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ fontWeight: 500 }}>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    style={styles.select}
                  >
                    <option value="editor">editor</option>
                    <option value="verifier">verifier</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>
                  <span style={{
                    ...styles.badge,
                    background: u.is_active ? '#DCFCE7' : '#FEE2E2',
                    color: u.is_active ? '#166534' : '#991B1B',
                  }}>
                    {u.is_active ? 'Активен' : 'Заблокирован'}
                  </span>
                </td>
                <td><button onClick={() => deleteUser(u.id)} style={styles.delBtn}>Удалить</button></td>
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
  select: { padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF' },
  badge: { padding: '3px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 },
  delBtn: { background: '#FEE2E2', color: '#991B1B', border: '1px solid #FECACA', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: 500 },
};
