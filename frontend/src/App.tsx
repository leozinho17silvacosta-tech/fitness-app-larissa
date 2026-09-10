import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { LoginPage } from "./Auth/Login";
import { RegisterPage } from "./Auth/Register";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import AdminStudentProfile from "./components/admin/AdminStudentProfile";
import Chat from "./pages/Chat";
import { TermosProtocolo } from "./pages/TermosProtocolo";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" reverseOrder={false} />

        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/terms" element={<TermosProtocolo />} />
          <Route path="/admin" element={<AdminDashboard />} />

          {/* 2. Rota dinâmica para o admin ver o perfil detalhado do aluno */}
          <Route
            path="/admin/student-profile/:id"
            element={<AdminStudentProfile />}
          />

          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
