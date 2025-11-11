import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Navbar from "@/components/Navbar";
import { User, Calendar, Edit2, Save, X, FileText, CalendarIcon } from "lucide-react";
import { getCurrentUser, getPostsByAuthor, logout, getUsers, Post } from "@/lib/storage";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const Profile = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAmputationType, setEditAmputationType] = useState("");
  const [editDateOfBirth, setEditDateOfBirth] = useState<Date | undefined>();
  const [editProfilePhoto, setEditProfilePhoto] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/auth?mode=login");
      return;
    }
    setCurrentUser(user);
    setEditName(user.fullName);
    setEditAmputationType(user.amputationType || "");
    setEditDateOfBirth(user.dateOfBirth ? new Date(user.dateOfBirth) : undefined);
    setEditProfilePhoto(user.profilePhoto || "");
    
    const posts = getPostsByAuthor(user.id);
    setUserPosts(posts);
  }, [navigate]);

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    toast.success("Sesión cerrada exitosamente");
    navigate("/");
  };

  const handleSaveProfile = () => {
    if (!editName.trim()) {
      toast.error("El nombre no puede estar vacío");
      return;
    }

    // Validar contraseña si se está intentando cambiar
    if (currentPassword || newPassword || confirmNewPassword) {
      if (!currentPassword) {
        toast.error("Debes ingresar tu contraseña actual");
        return;
      }
      if (!newPassword) {
        toast.error("Debes ingresar una nueva contraseña");
        return;
      }
      if (newPassword.length < 6) {
        toast.error("La nueva contraseña debe tener al menos 6 caracteres");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        toast.error("Las contraseñas no coinciden");
        return;
      }
      if (currentUser && currentPassword !== currentUser.password) {
        toast.error("La contraseña actual es incorrecta");
        return;
      }
    }

    if (currentUser) {
      const users = getUsers();
      const userIndex = users.findIndex(u => u.id === currentUser.id);
      
      if (userIndex !== -1) {
        users[userIndex].fullName = editName.trim();
        users[userIndex].amputationType = editAmputationType || undefined;
        users[userIndex].dateOfBirth = editDateOfBirth ? editDateOfBirth.toISOString() : undefined;
        users[userIndex].profilePhoto = editProfilePhoto.trim() || undefined;
        
        // Actualizar contraseña si se proporcionó una nueva
        if (newPassword) {
          users[userIndex].password = newPassword;
        }
        
        localStorage.setItem("users", JSON.stringify(users));
        
        setCurrentUser(users[userIndex]);
        setIsEditing(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        toast.success("Perfil actualizado exitosamente");
      }
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Experiencias personales": "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
      "Preguntas y respuestas": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
      "Recursos útiles": "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
      "Apoyo emocional": "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300",
      "Tecnología y prótesis": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
      "Otros": "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    };
    return colors[category] || colors["Otros"];
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen">
        <Navbar isAuthenticated={false} />
        <div className="container-custom py-12 text-center">
          <p className="text-muted-foreground">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar isAuthenticated={true} onLogout={handleLogout} />
      
      <main className="container-custom py-6 sm:py-8 px-4">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Mi Perfil</h1>

        {/* Profile Info Card */}
        <Card className="mb-6 sm:mb-8 shadow-elevated border-none">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                  {currentUser.profilePhoto ? (
                    <img 
                      src={currentUser.profilePhoto} 
                      alt={`Foto de perfil de ${currentUser.fullName}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 sm:h-8 sm:w-8 text-primary" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-xl sm:text-2xl">{currentUser.fullName}</CardTitle>
                  <CardDescription className="text-sm sm:text-base">@{currentUser.username}</CardDescription>
                </div>
              </div>
              {!isEditing ? (
                <Button variant="outline" onClick={() => setIsEditing(true)} aria-label="Editar perfil" className="w-full sm:w-auto text-sm sm:text-base">
                  <Edit2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  Editar
                </Button>
              ) : (
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button onClick={handleSaveProfile} aria-label="Guardar cambios" className="flex-1 sm:flex-initial text-sm sm:text-base">
                    <Save className="mr-2 h-4 w-4" aria-hidden="true" />
                    Guardar
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsEditing(false);
                      setEditName(currentUser.fullName);
                      setEditAmputationType(currentUser.amputationType || "");
                      setEditDateOfBirth(currentUser.dateOfBirth ? new Date(currentUser.dateOfBirth) : undefined);
                      setEditProfilePhoto(currentUser.profilePhoto || "");
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmNewPassword("");
                    }}
                    aria-label="Cancelar edición"
                    className="text-sm sm:text-base"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {isEditing ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="edit-profile-photo">URL de Foto de Perfil</Label>
                  <Input
                    id="edit-profile-photo"
                    type="url"
                    placeholder="https://ejemplo.com/foto.jpg"
                    value={editProfilePhoto}
                    onChange={(e) => setEditProfilePhoto(e.target.value)}
                    aria-label="URL de foto de perfil"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Nombre Completo</Label>
                  <Input
                    id="edit-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Editar nombre completo"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-date-of-birth">Fecha de Nacimiento</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !editDateOfBirth && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editDateOfBirth ? format(editDateOfBirth, "PPP") : <span>Selecciona una fecha</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={editDateOfBirth}
                        onSelect={setEditDateOfBirth}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-amputation">Tipo de Amputación</Label>
                  <Select value={editAmputationType} onValueChange={setEditAmputationType}>
                    <SelectTrigger id="edit-amputation">
                      <SelectValue placeholder="Selecciona una opción" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No especificar</SelectItem>
                      <SelectItem value="Brazo">Brazo</SelectItem>
                      <SelectItem value="Mano">Mano</SelectItem>
                      <SelectItem value="Pierna">Pierna</SelectItem>
                      <SelectItem value="Pie">Pie</SelectItem>
                      <SelectItem value="Múltiples">Múltiples</SelectItem>
                      <SelectItem value="Prefiero no decir">Prefiero no decir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Separator className="my-4" />
                
                <div className="space-y-4">
                  <h3 className="font-semibold text-base sm:text-lg">Cambiar Contraseña</h3>
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Contraseña Actual</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      aria-label="Contraseña actual"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nueva Contraseña</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      aria-label="Nueva contraseña"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-new-password">Confirmar Nueva Contraseña</Label>
                    <Input
                      id="confirm-new-password"
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      aria-label="Confirmar nueva contraseña"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-1">Correo electrónico</p>
                    <p className="font-medium text-sm sm:text-base">{currentUser.email}</p>
                  </div>
                  {currentUser.dateOfBirth && (
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-1">Edad</p>
                      <p className="font-medium text-sm sm:text-base">
                        {Math.floor((new Date().getTime() - new Date(currentUser.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))} años
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-1">Tipo de amputación</p>
                    <p className="font-medium text-sm sm:text-base">{currentUser.amputationType || "No especificado"}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
                      Miembro desde
                    </p>
                    <p className="font-medium text-sm sm:text-base">
                      {new Date(currentUser.registeredAt).toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <FileText className="h-3 w-3 sm:h-4 sm:w-4" aria-hidden="true" />
                      Publicaciones
                    </p>
                    <p className="font-medium text-sm sm:text-base">{userPosts.length}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* User Posts */}
        <Card className="shadow-medium border-none">
          <CardHeader>
            <CardTitle className="text-xl sm:text-2xl">Mis Publicaciones</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {userPosts.length === 0 
                ? "Aún no has creado publicaciones" 
                : `Has compartido ${userPosts.length} ${userPosts.length === 1 ? 'publicación' : 'publicaciones'}`
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userPosts.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <p className="text-sm sm:text-base text-muted-foreground mb-4">
                  Comparte tu primera historia con la comunidad
                </p>
                <Link to="/dashboard">
                  <Button aria-label="Ir al foro para crear publicación" className="w-full sm:w-auto">
                    Crear Publicación
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {userPosts.map((post, index) => (
                  <div key={post.id}>
                    {index > 0 && <Separator className="my-4" />}
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4">
                        <div className="flex-1 w-full">
                          <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
                            {post.category}
                          </Badge>
                          <h3 className="font-semibold text-base sm:text-lg mt-2">{post.title}</h3>
                          <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {new Date(post.createdAt).toLocaleDateString('es-ES', { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </p>
                          <p className="text-sm sm:text-base text-muted-foreground mt-2 line-clamp-2">
                            {post.content}
                          </p>
                        </div>
                        <Link to={`/post/${post.id}`} className="w-full sm:w-auto">
                          <Button variant="outline" size="sm" aria-label={`Ver publicación: ${post.title}`} className="w-full sm:w-auto">
                            Ver
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Profile;
