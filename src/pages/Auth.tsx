import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Navbar from "@/components/Navbar";
import { Users, AlertCircle, CheckCircle, CalendarIcon } from "lucide-react";
import { getUsers, addUser, setCurrentUser, User } from "@/lib/storage";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { es } from "date-fns/locale";


const Auth = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  
  // Register form
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [amputationType, setAmputationType] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState<Date>();

  useEffect(() => {
    // Verificar si ya está autenticado
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!loginEmail || !loginPassword) {
      setError("Por favor completa todos los campos");
      return;
    }

    const users = getUsers();
    const user = users.find(
      u => (u.email === loginEmail || u.username === loginEmail) && u.password === loginPassword
    );

    if (user) {
      setCurrentUser(user.id);
      toast.success(`¡Bienvenido/a de nuevo, ${user.fullName}!`);
      navigate("/dashboard");
    } else {
      setError("Credenciales incorrectas. Por favor verifica tu correo/usuario y contraseña.");
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validaciones
    if (!fullName || !email || !username || !password || !confirmPassword) {
      setError("Por favor completa todos los campos obligatorios");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Por favor ingresa un correo electrónico válido");
      return;
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    const users = getUsers();
    
    if (users.some(u => u.email === email)) {
      setError("Ya existe una cuenta con este correo electrónico");
      return;
    }

    if (users.some(u => u.username === username)) {
      setError("Este nombre de usuario ya está en uso");
      return;
    }

    // Crear nuevo usuario
    const newUser: User = {
      id: Date.now().toString(),
      email,
      username,
      fullName,
      password,
      amputationType: amputationType || undefined,
      dateOfBirth: dateOfBirth ? dateOfBirth.toISOString() : undefined,
      registeredAt: new Date().toISOString(),
    };

    addUser(newUser);
    setSuccess("¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.");
    toast.success("Cuenta creada exitosamente");
    
    // Limpiar formulario
    setFullName("");
    setEmail("");
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setAmputationType("");
    setDateOfBirth(undefined);
    
    // Cambiar a pestaña de login después de 2 segundos
    setTimeout(() => {
      setMode("login");
      setSuccess("");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar isAuthenticated={false} />
      
      <main className="container-custom py-8 sm:py-12 px-4">
        <div className="mx-auto max-w-md">
          <div className="mb-6 sm:mb-8 text-center">
            <Users className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-primary mb-3 sm:mb-4" aria-hidden="true" />
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">DigiForum</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              {mode === "login" ? "Inicia sesión en tu cuenta" : "Crea tu cuenta y únete a la comunidad"}
            </p>
          </div>

          <Tabs value={mode} onValueChange={(v) => setMode(v as "login" | "register")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 sm:mb-6">
              <TabsTrigger value="login" className="text-sm sm:text-base">Iniciar Sesión</TabsTrigger>
              <TabsTrigger value="register" className="text-sm sm:text-base">Crear Cuenta</TabsTrigger>
            </TabsList>

            {/* Login Tab */}
            <TabsContent value="login">
              <Card className="shadow-medium border-none">
                <form onSubmit={handleLogin}>
                  <CardHeader>
                    <CardTitle className="text-xl sm:text-2xl">Iniciar Sesión</CardTitle>
                    <CardDescription className="text-sm sm:text-base">
                      Ingresa con tu correo o nombre de usuario
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {error && (
                      <Alert variant="destructive" role="alert">
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Correo o Usuario</Label>
                      <Input
                        id="login-email"
                        type="text"
                        placeholder="tu@correo.com o usuario"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="email"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Contraseña</Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="Tu contraseña"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="current-password"
                      />
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="remember-me"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="mr-2 h-4 w-4"
                      />
                      <Label htmlFor="remember-me" className="cursor-pointer font-normal">
                        Recordarme
                      </Label>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col gap-3 sm:gap-4">
                    <Button type="submit" className="w-full text-sm sm:text-base" size="lg">
                      Iniciar Sesión
                    </Button>
                    <Button 
                      type="button" 
                      variant="link" 
                      className="w-full"
                      onClick={() => toast.info("Contacta al administrador para recuperar tu contraseña")}
                    >
                      ¿Olvidaste tu contraseña?
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>

            {/* Register Tab */}
            <TabsContent value="register">
              <Card className="shadow-medium border-none">
                <form onSubmit={handleRegister}>
                  <CardHeader>
                    <CardTitle className="text-xl sm:text-2xl">Crear Cuenta</CardTitle>
                    <CardDescription className="text-sm sm:text-base">
                      Únete a nuestra comunidad de apoyo
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {error && (
                      <Alert variant="destructive" role="alert">
                        <AlertCircle className="h-4 w-4" aria-hidden="true" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    
                    {success && (
                      <Alert className="border-green-500 bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100" role="status">
                        <CheckCircle className="h-4 w-4" aria-hidden="true" />
                        <AlertDescription>{success}</AlertDescription>
                      </Alert>
                    )}
                    
                    <div className="space-y-2">
                      <Label htmlFor="full-name">Nombre Completo *</Label>
                      <Input
                        id="full-name"
                        type="text"
                        placeholder="Tu nombre completo"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="name"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Correo Electrónico *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="tu@correo.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="email"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="username">Nombre de Usuario *</Label>
                      <Input
                        id="username"
                        type="text"
                        placeholder="usuario123"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="username"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password">Contraseña *</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Mínimo 8 caracteres"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="new-password"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirmar Contraseña *</Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        placeholder="Repite tu contraseña"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        aria-required="true"
                        autoComplete="new-password"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="date-of-birth">Fecha de Nacimiento (Opcional)</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !dateOfBirth && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateOfBirth 
                            ? format(dateOfBirth, "PPP", { locale: es }) 
                            : "Selecciona una fecha"}
                          </Button>
                        </PopoverTrigger>

                        <PopoverContent 
                        align="start"
                        className="w-auto p-0 pointer-events-auto" 
                        >
                          <Calendar
                            key={mode}
                            mode="single"
                            selected={dateOfBirth}
                            onSelect={setDateOfBirth}
                            disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                            }
                            locale={es}
                            captionLayout="dropdown"     // ✔ Selector mes/año
                            fromYear={1900}               // ✔ Límite inferior
                            toYear={new Date().getFullYear()} // ✔ Límite superior
                            initialFocus
                          />

                        </PopoverContent>
                      </Popover>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="amputation-type">Tipo de Amputación (Opcional)</Label>
                      <Select value={amputationType} onValueChange={setAmputationType}>
                        <SelectTrigger id="amputation-type">
                          <SelectValue placeholder="Selecciona una opción" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Brazo">Brazo</SelectItem>
                          <SelectItem value="Mano">Mano</SelectItem>
                          <SelectItem value="Pierna">Pierna</SelectItem>
                          <SelectItem value="Pie">Pie</SelectItem>
                          <SelectItem value="Múltiples">Múltiples</SelectItem>
                          <SelectItem value="Prefiero no decir">Prefiero no decir</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="w-full text-sm sm:text-base" size="lg">
                      Crear Cuenta
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>
          </Tabs>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Al registrarte, aceptas ser parte de una comunidad de apoyo mutuo y respeto.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Auth;
