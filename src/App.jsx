import { Navigate, Route, Routes } from 'react-router-dom';
import AuthLayout from './components/layout/AuthLayout.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import Home from './pages/Home.jsx';
import ReservarCita from './pages/ReservarCita.jsx';
import MisCitas from './pages/MisCitas.jsx';
import AgendaMedico from './pages/AgendaMedico.jsx';
import Informacion from './pages/Informacion.jsx';
import MiPerfil from './pages/MiPerfil.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/inicio" element={<Home />} />
          <Route path="/reservar-cita" element={<ReservarCita />} />
          <Route path="/agenda-medico" element={<AgendaMedico />} />
          <Route path="/citas" element={<MisCitas />} />
          <Route path="/informacion" element={<Informacion />} />
          <Route path="/perfil" element={<MiPerfil />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/inicio" replace />} />
      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes>
  );
}
