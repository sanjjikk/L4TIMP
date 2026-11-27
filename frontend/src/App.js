import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Publications from './pages/Publications';
import PublicationDetail from './pages/PublicationDetail';
import PublicationNew from './pages/PublicationNew';
import Queue from './pages/Queue';
import Sources from './pages/Sources';
import Users from './pages/Users';
import Reports from './pages/Reports';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />
          <Route path="/publications" element={
            <PrivateRoute><Publications /></PrivateRoute>
          } />
          <Route path="/publications/new" element={
            <PrivateRoute roles={['editor', 'admin']}><PublicationNew /></PrivateRoute>
          } />
          <Route path="/publications/:id" element={
            <PrivateRoute><PublicationDetail /></PrivateRoute>
          } />
          <Route path="/queue" element={
            <PrivateRoute roles={['verifier', 'admin']}><Queue /></PrivateRoute>
          } />
          <Route path="/sources" element={
            <PrivateRoute roles={['admin']}><Sources /></PrivateRoute>
          } />
          <Route path="/users" element={
            <PrivateRoute roles={['admin']}><Users /></PrivateRoute>
          } />
          <Route path="/reports" element={
            <PrivateRoute roles={['admin']}><Reports /></PrivateRoute>
          } />
          <Route path="/profile" element={
            <PrivateRoute><Profile /></PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} />
    </AuthProvider>
  );
}
