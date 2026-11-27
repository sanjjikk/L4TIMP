import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { to: '/dashboard', label: 'Дашборд', show: true },
    { to: '/publications', label: 'Публикации', show: true },
    { to: '/queue', label: 'Очередь', show: ['verifier', 'admin'].includes(user?.role) },
    { to: '/sources', label: 'Источники', show: user?.role === 'admin' },
    { to: '/users', label: 'Пользователи', show: user?.role === 'admin' },
    { to: '/reports', label: 'Отчёты', show: user?.role === 'admin' },
    { to: '/profile', label: 'Профиль', show: true },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <div style={styles.links}>
          {navItems.filter((item) => item.show).map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  ...styles.link,
                  ...(active ? styles.activeLink : {}),
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <div style={styles.right}>
          <span style={styles.userBadge}>
            {user?.username} ({user?.role})
          </span>
          <button onClick={logout} style={styles.logoutBtn}>Выйти</button>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: '#111827',
    borderBottom: '3px solid #0F766E',
    color: '#FFFFFF',
    padding: '0 2rem',
  },
  inner: {
    maxWidth: '1180px',
    margin: '0 auto',
    minHeight: '58px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    flexWrap: 'wrap',
  },
  link: {
    color: '#D1D5DB',
    padding: '0.45rem 0.85rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '0.92rem',
    fontWeight: 500,
  },
  activeLink: {
    background: '#0F766E',
    color: '#FFFFFF',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
  },
  userBadge: {
    color: '#9CA3AF',
    fontSize: '0.85rem',
  },
  logoutBtn: {
    background: '#991B1B',
    color: '#FFFFFF',
    border: 'none',
    padding: '0.4rem 0.9rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 500,
  },
};
