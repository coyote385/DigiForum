import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut, User, MessageSquare } from "lucide-react";
import logo from "@/assets/DiFoDo.png";

interface NavbarProps {
  isAuthenticated: boolean;
  onLogout?: () => void;
}

const Navbar = ({ isAuthenticated, onLogout }: NavbarProps) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-nav-footer shadow-soft" role="navigation" aria-label="Navegación principal">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between">
          <Link 
            to="/" 
            className="flex items-center hover:opacity-80 transition-smooth"
            aria-label="Ir a la página de inicio"
          >
            <img src={logo} alt="DIFO - Digiforum" className="h-14 w-auto" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" size="sm" aria-label="Ir al foro" className="text-xs sm:text-sm">
                    <MessageSquare className="h-4 w-4 sm:mr-2" aria-hidden="true" />
                    <span className="hidden sm:inline">Foro</span>
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button variant="ghost" size="sm" aria-label="Ver mi perfil" className="text-xs sm:text-sm">
                    <User className="h-4 w-4 sm:mr-2" aria-hidden="true" />
                    <span className="hidden sm:inline">Mi Perfil</span>
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  aria-label="Cerrar sesión"
                  className="text-xs sm:text-sm"
                >
                  <LogOut className="h-4 w-4 sm:mr-2" aria-hidden="true" />
                  <span className="hidden sm:inline">Cerrar Sesión</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/auth?mode=login">
                  <Button variant="ghost" size="sm" aria-label="Iniciar sesión" className="text-xs sm:text-sm">
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link to="/auth?mode=register">
                  <Button variant="default" size="sm" aria-label="Crear cuenta nueva" className="text-xs sm:text-sm">
                    Crear Cuenta
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
