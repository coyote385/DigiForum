import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Users, LogOut, User, Home, MessageSquare } from "lucide-react";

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
            className="flex items-center gap-2 text-xl font-bold text-primary hover:opacity-80 transition-smooth"
            aria-label="Ir a la página de inicio"
          >
            <Users className="h-6 w-6" aria-hidden="true" />
            <span className="text-foreground">Extremidades Conectadas</span>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <Button variant="ghost" size="sm" aria-label="Ir al foro">
                    <MessageSquare className="mr-2 h-4 w-4" aria-hidden="true" />
                    Foro
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button variant="ghost" size="sm" aria-label="Ver mi perfil">
                    <User className="mr-2 h-4 w-4" aria-hidden="true" />
                    Mi Perfil
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                  Cerrar Sesión
                </Button>
              </>
            ) : (
              <>
                <Link to="/auth?mode=login">
                  <Button variant="ghost" size="sm" aria-label="Iniciar sesión">
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link to="/auth?mode=register">
                  <Button variant="default" size="sm" aria-label="Crear cuenta nueva">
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
