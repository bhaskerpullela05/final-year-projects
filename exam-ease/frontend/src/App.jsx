import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/StudentDashboard';
import ExamRoom from './pages/student/ExamRoom';
import Results from './pages/student/Results';
import ExaminerDashboard from './pages/examiner/ExaminerDashboard';
import CreateExam from './pages/examiner/CreateExam';
import ExamDetail from './pages/examiner/ExamDetail';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageExams from './pages/admin/ManageExams';
import './index.css';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex-center" style={{height:'100vh'}}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/exam/:id" element={<ProtectedRoute roles={['student']}><ExamRoom /></ProtectedRoute>} />
        <Route path="/results" element={<ProtectedRoute roles={['student']}><Results /></ProtectedRoute>} />
        <Route path="/examiner" element={<ProtectedRoute roles={['examiner','admin']}><ExaminerDashboard /></ProtectedRoute>} />
        <Route path="/examiner/create" element={<ProtectedRoute roles={['examiner','admin']}><CreateExam /></ProtectedRoute>} />
        <Route path="/examiner/exam/:id" element={<ProtectedRoute roles={['examiner','admin']}><ExamDetail /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/exams" element={<ProtectedRoute roles={['admin']}><ManageExams /></ProtectedRoute>} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: '#131f35', color: '#e2e8f0', border: '1px solid #1e3a5f' }}} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
