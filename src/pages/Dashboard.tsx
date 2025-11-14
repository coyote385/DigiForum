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
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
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
    setFilteredPosts(allPosts);
  };

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredPosts(posts);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = posts.filter(post => 
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.authorName.toLowerCase().includes(query)
      );
      setFilteredPosts(filtered);
    }
  }, [searchQuery, posts]);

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
      
      <main className="container-custom py-8" role="main">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Foro de la Comunidad</h1>
          <p className="text-muted-foreground">
            Bienvenido/a de nuevo, {currentUser?.fullName}
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-6">
          <Label htmlFor="search-posts" className="sr-only">Buscar publicaciones</Label>
          <Input
            id="search-posts"
            type="search"
            placeholder="Buscar por título, contenido, categoría o autor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-2xl"
            aria-label="Buscar publicaciones en el foro"
          />
        </div>

        {/* Create Post Section */}
        <Card className="mb-8 shadow-medium border-none" role="region" aria-label="Crear nueva publicación">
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
        <div className="space-y-6" role="region" aria-label="Lista de publicaciones">
          <h2 className="text-2xl font-bold">
            {searchQuery ? `Resultados de búsqueda (${filteredPosts.length})` : "Publicaciones Recientes"}
          </h2>
          
          {filteredPosts.length === 0 ? (
            searchQuery ? (
              <Card className="shadow-soft border-none">
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">
                    No se encontraron publicaciones que coincidan con "{searchQuery}"
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-soft border-none">
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">
                    Aún no hay publicaciones. ¡Sé el primero en compartir!
                  </p>
                </CardContent>
              </Card>
            )
          ) : (
            <div className="space-y-6">
              {filteredPosts.map((post) => (
                <Card key={post.id} className="shadow-soft border-none hover:shadow-medium transition-shadow" role="article" aria-label={`Publicación: ${post.title}`}>
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getCategoryColor(post.category)} role="status" aria-label={`Categoría: ${post.category}`}>
                        {post.category}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl mb-2">
                      <h3>{post.title}</h3>
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 text-sm">
                      <span aria-label={`Autor: ${post.authorName}`}>Por {post.authorName}</span>
                      <span className="flex items-center gap-1" aria-label={`Fecha de publicación: ${new Date(post.createdAt).toLocaleDateString("es-ES", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}`}>
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        <time dateTime={post.createdAt}>
                          {new Date(post.createdAt).toLocaleDateString("es-ES", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </time>
                      </span>
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-3">
                      {post.content}
                    </p>
                  </CardContent>

                  <CardFooter>
                    <Link to={`/post/${post.id}`} className="w-full" aria-label={`Leer más sobre ${post.title}`}>
                      <Button variant="outline" className="w-full group">
                        Leer más
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
