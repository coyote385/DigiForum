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
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  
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
      
      <main className="container-custom py-4 sm:py-6 md:py-8 px-4">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Foro de la Comunidad</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Bienvenido/a de nuevo, {currentUser?.fullName}
          </p>
        </div>

        {/* Create Post Section */}
        <Card className="mb-6 md:mb-8 shadow-medium border-none">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <PenSquare className="h-5 w-5" aria-hidden="true" />
                Crear Nueva Publicación
              </CardTitle>
              {!isCreating && (
                <Button onClick={() => setIsCreating(true)} aria-label="Comenzar a crear publicación" className="w-full sm:w-auto">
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
              <CardFooter className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" aria-label="Publicar nueva entrada" className="w-full sm:w-auto">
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
                  className="w-full sm:w-auto"
                >
                  Cancelar
                </Button>
              </CardFooter>
            </form>
          )}
        </Card>

        {/* Posts List */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold">Todas las Publicaciones</h2>
            <div className="w-full sm:w-64">
              <Label htmlFor="category-filter" className="sr-only">Filtrar por categoría</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger id="category-filter" className="w-full">
                  <SelectValue placeholder="Filtrar por categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todas">Todas las categorías</SelectItem>
                  <SelectItem value="Experiencias personales">Experiencias personales</SelectItem>
                  <SelectItem value="Preguntas y respuestas">Preguntas y respuestas</SelectItem>
                  <SelectItem value="Recursos útiles">Recursos útiles</SelectItem>
                  <SelectItem value="Apoyo emocional">Apoyo emocional</SelectItem>
                  <SelectItem value="Tecnología y prótesis">Tecnología y prótesis</SelectItem>
                  <SelectItem value="Otros">Otros</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.filter(post => selectedCategory === "Todas" || post.category === selectedCategory).length === 0 ? (
              <Card className="md:col-span-2 lg:col-span-3 shadow-soft border-none">
                <CardContent className="py-12 text-center">
                  <p className="text-sm sm:text-base text-muted-foreground">
                    {selectedCategory === "Todas" 
                      ? "No hay publicaciones aún. ¡Sé el primero en compartir!"
                      : `No hay publicaciones en la categoría "${selectedCategory}".`
                    }
                  </p>
                </CardContent>
              </Card>
            ) : (
              posts.filter(post => selectedCategory === "Todas" || post.category === selectedCategory).map((post) => (
                <Card key={post.id} className="shadow-medium hover:shadow-elevated transition-smooth border-none flex flex-col">
                  <CardHeader>
                    <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
                      {post.category}
                    </Badge>
                    <CardTitle className="mt-3 line-clamp-2 text-lg sm:text-xl">{post.title}</CardTitle>
                    <CardDescription className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                      <span>Por {post.authorName}</span>
                      <span className="hidden sm:inline">·</span>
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
                  <CardContent className="flex-1">
                    <p className="text-sm sm:text-base text-muted-foreground line-clamp-3">
                      {post.content}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Link to={`/post/${post.id}`} className="w-full">
                      <Button variant="ghost" className="w-full text-sm sm:text-base" aria-label={`Leer más sobre ${post.title}`}>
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
