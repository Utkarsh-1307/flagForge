import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Organizations from './pages/Organizations';
import CreateOrganization from './pages/CreateOrganization';
import AuthGuard from './guards/AuthGuard';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/organizations"
        element={
          <AuthGuard>
            <Organizations />
          </AuthGuard>
        }
      />
      <Route
        path="/organizations/new"
        element={
          <AuthGuard>
            <CreateOrganization />
          </AuthGuard>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
