import { Link, useNavigate } from "react-router-dom";
import { Home, Dumbbell, MessageSquare, LogOut } from "lucide-react";

export default function MobileNav() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <>
      {/* Barra Inferior para Celular */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center h-16 z-50 shadow-lg">
        {user.role === "admin" ? (
          <Link
            to="/admin"
            className="flex flex-col items-center text-gray-600 hover:text-blue-600"
          >
            <Home size={24} />
            <span className="text-xs">Painel</span>
          </Link>
        ) : (
          <Link
            to="/student"
            className="flex flex-col items-center text-gray-600 hover:text-blue-600"
          >
            <Home size={24} />
            <span className="text-xs">Treinos</span>
          </Link>
        )}

        <Link
          to="/chat"
          className="flex flex-col items-center text-gray-600 hover:text-blue-600"
        >
          <MessageSquare size={24} />
          <span className="text-xs">Chat</span>
        </Link>

        <button
          onClick={handleLogout}
          className="flex flex-col items-center text-red-500 hover:text-red-700"
        >
          <LogOut size={24} />
          <span className="text-xs">Sair</span>
        </button>
      </nav>
    </>
  );
}
