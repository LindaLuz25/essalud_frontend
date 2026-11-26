import { createContext, useContext, useState } from 'react';
import * as authApi from '../api/auth.js';

const AuthContext = createContext(null);

function leerSesionGuardada() {
  const token = localStorage.getItem('miconsulta_token');
  const username = localStorage.getItem('miconsulta_username');
  const rol = localStorage.getItem('miconsulta_rol');
  return token ? { token, username, rol } : null;
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(leerSesionGuardada);

  function guardarSesion(data) {
    localStorage.setItem('miconsulta_token', data.token);
    localStorage.setItem('miconsulta_username', data.username);
    localStorage.setItem('miconsulta_rol', data.rol);
    setAuth({ token: data.token, username: data.username, rol: data.rol });
  }

  async function login(username, password) {
    const data = await authApi.login(username, password);
    guardarSesion(data);
    return data;
  }

  async function registrarPaciente(payload) {
    const data = await authApi.registrarPaciente(payload);
    guardarSesion(data);
    return data;
  }

  function logout() {
    localStorage.removeItem('miconsulta_token');
    localStorage.removeItem('miconsulta_username');
    localStorage.removeItem('miconsulta_rol');
    setAuth(null);
  }

  return (
    <AuthContext.Provider value={{ auth, login, registrarPaciente, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
