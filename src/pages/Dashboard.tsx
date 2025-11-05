import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { PenSquare, ArrowRight, Calendar } from "lucide-react";
import { getPosts, addPost, Post, getCurrentUser, logout } from "@/lib/storage";
import { toast } from "sonner";

const Dashboard = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  
  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/auth?mode=login");
      return;
    }
    setCurrentUser(user);
    loadPosts();
  }, [navigate]);

  const loadPosts = () => {
    const allPosts = getPosts();
    setPosts(allPosts);
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    toast.success("Sesión cerrada exitosamente");
    navigate("/");
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !category || !content.trim()) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    if (!currentUser) {
      toast.error("Debes iniciar sesión para crear publicaciones");
      return;
    }

    const newPost: Post = {
      id: Date.now().toString(),
      title: title.trim(),
      category,
      content: content.trim(),
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      createdAt: new Date().toISOString(),
    };

    addPost(newPost);
    toast.success("Publicación creada exitosamente");
    
    // Reset form
    setTitle("");
    setCategory("");
    setContent("");
    setIsCreating(false);
    
    // Reload posts
    loadPosts();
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

  return (
    <div className="min-h-screen">
      <Navbar isAuthenticated={true} onLogout={handleLogout} />
      
      <main className="container-custom py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Foro de la Comunidad</h1>
          <p className="text-muted-foreground">
            Bienvenido/a de nuevo, {currentUser?.fullName}
          </p>
        </div>

        {/* Create Post Section */}
        <Card className="mb-8 shadow-medium border-none">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <PenSquare className="h-5 w-5" aria-hidden="true" />
                Crear Nueva Publicación
              </CardTitle>
              {!isCreating && (
                <Button onClick={() => setIsCreating(true)} aria-label="Comenzar a crear publicación">
                  Comenzar
                </Button>
              )}
            </div>
          </CardHeader>
          
          {isCreating && (
            <form onSubmit={handleCreatePost}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="post-title">Título *</Label>
                  <Input
                    id="post-title"
                    type="text"
                    placeholder="Escribe un título descriptivo"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    aria-required="true"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="post-category">Categoría *</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger id="post-category" aria-required="true">
                      <SelectValue placeholder="Selecciona una categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Experiencias personales">Experiencias personales</SelectItem>
                      <SelectItem value="Preguntas y respuestas">Preguntas y respuestas</SelectItem>
                      <SelectItem value="Recursos útiles">Recursos útiles</SelectItem>
                      <SelectItem value="Apoyo emocional">Apoyo emocional</SelectItem>
                      <SelectItem value="Tecnología y prótesis">Tecnología y prótesis</SelectItem>
                      <SelectItem value="Otros">Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="post-content">Contenido *</Label>
                  <Textarea
                    id="post-content"
                    placeholder="Comparte tu historia, pregunta o recurso..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    aria-required="true"
                    rows={6}
                    className="resize-none"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button type="submit" aria-label="Publicar nueva entrada">
                  Publicar
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsCreating(false);
                    setTitle("");
                    setCategory("");
                    setContent("");
                  }}
                  aria-label="Cancelar creación de publicación"
                >
                  Cancelar
                </Button>
              </CardFooter>
            </form>
          )}
        </Card>

        {/* Posts List */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Todas las Publicaciones</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.length === 0 ? (
              <Card className="md:col-span-2 lg:col-span-3 shadow-soft border-none">
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">
                    No hay publicaciones aún. ¡Sé el primero en compartir!
                  </p>
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => (
                <Card key={post.id} className="shadow-medium hover:shadow-elevated transition-smooth border-none">
                  <CardHeader>
                    <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
                      {post.category}
                    </Badge>
                    <CardTitle className="mt-3 line-clamp-2">{post.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <span>Por {post.authorName}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {new Date(post.createdAt).toLocaleDateString('es-ES', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-3">
                      {post.content}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Link to={`/post/${post.id}`} className="w-full">
                      <Button variant="ghost" className="w-full" aria-label={`Leer más sobre ${post.title}`}>
                        Leer Más
                        <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
