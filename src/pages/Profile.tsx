import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import Navbar from "@/components/Navbar";
import { User, Calendar, Edit2, Save, X, FileText, CalendarIcon, Bookmark } from "lucide-react";
import { getCurrentUser, getPostsByAuthor, logout, getUsers, Post, getUserSavedPosts } from "@/lib/storage";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const Profile = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAmputationType, setEditAmputationType] = useState("");
  const [editDateOfBirth, setEditDateOfBirth] = useState<Date | undefined>();
  const [editProfilePhoto, setEditProfilePhoto] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string>("");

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
    setPhotoPreview(user.profilePhoto || "");
    
    const posts = getPostsByAuthor(user.id);
    setUserPosts(posts);
    
    // Cargar publicaciones guardadas
    const saved = getUserSavedPosts(user.id);
    setSavedPosts(saved);
  }, [navigate]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("La imagen debe ser menor a 5MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setEditProfilePhoto(result);
        setPhotoPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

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
        users[userIndex].amputationType = editAmputationType === "no_especificar" ? undefined : editAmputationType || undefined;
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

  const renderPostsList = (posts: Post[], emptyMessage: string) => {
    if (posts.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">{emptyMessage}</p>
          <Link to="/dashboard">
            <Button aria-label="Ir al foro">
              Ir al Foro
            </Button>
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {posts.map((post, index) => (
          <div key={post.id}>
            {index > 0 && <Separator className="my-4" />}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
                    {post.category}
                  </Badge>
                  <h3 className="font-semibold text-lg mt-2">{post.title}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <User className="h-3 w-3" aria-hidden="true" />
                    {post.authorName}
                    <span className="mx-1">•</span>
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {new Date(post.createdAt).toLocaleDateString('es-ES', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-muted-foreground mt-2 line-clamp-2">
                    {post.content}
                  </p>
                </div>
                <Link to={`/post/${post.id}`}>
                  <Button variant="outline" size="sm" aria-label={`Ver publicación: ${post.title}`}>
                    Ver
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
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
      
      <main className="container-custom py-8">
        <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>

        {/* Profile Info Card */}
        <Card className="mb-8 shadow-elevated border-none">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                  {currentUser.profilePhoto ? (
                    <img 
                      src={currentUser.profilePhoto} 
                      alt={`Foto de perfil de ${currentUser.fullName}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-8 w-8 text-primary" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-2xl">{currentUser.fullName}</CardTitle>
                  <CardDescription>@{currentUser.username}</CardDescription>
                </div>
              </div>
              {!isEditing ? (
                <Button variant="outline" onClick={() => setIsEditing(true)} aria-label="Editar perfil">
                  <Edit2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  Editar
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleSaveProfile} aria-label="Guardar cambios">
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
                      setPhotoPreview(currentUser.profilePhoto || "");
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmNewPassword("");
                    }}
                    aria-label="Cancelar edición"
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
                  <Label htmlFor="edit-profile-photo">Foto de Perfil</Label>
                  <div className="flex items-center gap-4">
                    {photoPreview && (
                      <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-border">
                        <img 
                          src={photoPreview} 
                          alt="Vista previa"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <Input
                        id="edit-profile-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={handlePhotoChange}
                        aria-label="Subir foto de perfil"
                        className="cursor-pointer"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Formatos: JPG, PNG, WEBP. Máximo 5MB
                      </p>
                    </div>
                  </div>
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
                        captionLayout="dropdown"   // ✔ Selector mes/año funcionando
                        fromYear={1900}
                        toYear={new Date().getFullYear()}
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
                      <SelectItem value="no_especificar">No especificar</SelectItem>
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
                  <h3 className="font-semibold">Cambiar Contraseña</h3>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Correo electrónico</p>
                    <p className="font-medium">{currentUser.email}</p>
                  </div>
                  {currentUser.dateOfBirth && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Edad</p>
                      <p className="font-medium">
                        {Math.floor((new Date().getTime() - new Date(currentUser.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))} años
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Tipo de amputación</p>
                    <p className="font-medium">{currentUser.amputationType || "No especificado"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      Miembro desde
                    </p>
                    <p className="font-medium">
                      {new Date(currentUser.registeredAt).toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Publicaciones
                    </p>
                    <p className="font-medium">{userPosts.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Bookmark className="h-4 w-4" aria-hidden="true" />
                      Guardadas
                    </p>
                    <p className="font-medium">{savedPosts.length}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Posts Tabs */}
        <Card className="shadow-medium border-none">
          <CardHeader>
            <CardTitle>Publicaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="my-posts" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="my-posts" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Mis Publicaciones ({userPosts.length})
                </TabsTrigger>
                <TabsTrigger value="saved-posts" className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4" />
                  Guardadas ({savedPosts.length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="my-posts">
                {renderPostsList(userPosts, "Comparte tu primera historia con la comunidad")}
              </TabsContent>
              
              <TabsContent value="saved-posts">
                {renderPostsList(savedPosts, "Aún no has guardado ninguna publicación")}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Profile;