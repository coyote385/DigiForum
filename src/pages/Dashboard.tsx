import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import { PenSquare, ArrowRight, Calendar, Info } from "lucide-react";
import { getPosts, addPost, Post, getCurrentUser, logout, togglePostLike, hasUserLikedPost, getPostLikesCount, toggleSavedPost, hasUserSavedPost } from "@/lib/storage";
import { toast } from "sonner";

const Dashboard = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [rulesOpen, setRulesOpen] = useState(false);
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
    let filtered = posts;

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(post => post.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post => 
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.authorName.toLowerCase().includes(query)
      );
    }

    setFilteredPosts(filtered);
  }, [searchQuery, selectedCategory, posts]);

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
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Foro de la Comunidad</h1>
            <p className="text-muted-foreground">
              Bienvenido/a de nuevo, {currentUser?.fullName}
            </p>
          </div>
          <Dialog open={rulesOpen} onOpenChange={setRulesOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" aria-label="Ver normas del foro">
                <Info className="h-4 w-4 mr-2" />
                Normas del Foro
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Normas del Foro</DialogTitle>
                <DialogDescription>
                  Por favor, lee y respeta estas normas para mantener un ambiente respetuoso y constructivo.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="font-semibold mb-2">1. Respeto y cortesía</h3>
                  <p className="text-muted-foreground">
                    Trata a todos los miembros con respeto. No se tolerarán insultos, acoso, discriminación o cualquier forma de comportamiento ofensivo.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">2. Contenido apropiado</h3>
                  <p className="text-muted-foreground">
                    Publica contenido relevante y apropiado. No compartas material ofensivo, ilegal, spam o publicidad no autorizada.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">3. Categorías correctas</h3>
                  <p className="text-muted-foreground">
                    Asegúrate de publicar en la categoría correcta para facilitar la navegación y búsqueda de información.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">4. Privacidad</h3>
                  <p className="text-muted-foreground">
                    No compartas información personal tuya o de otros sin consentimiento. Respeta la privacidad de todos los miembros.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">5. Propiedad intelectual</h3>
                  <p className="text-muted-foreground">
                    Respeta los derechos de autor. Si compartes contenido de terceros, asegúrate de dar el crédito apropiado.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">6. Uso del lenguaje</h3>
                  <p className="text-muted-foreground">
                    Escribe de forma clara y comprensible. Evita el uso excesivo de mayúsculas, que se considera gritar.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">7. Moderación</h3>
                  <p className="text-muted-foreground">
                    Los moderadores tienen la autoridad para editar, mover o eliminar contenido que viole estas normas. Las decisiones de moderación son finales.
                  </p>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-muted-foreground italic">
                    El incumplimiento de estas normas puede resultar en advertencias, suspensiones temporales o expulsión permanente del foro.
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-6 space-y-4">
          <div>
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

          <div className="space-y-2" role="group" aria-label="Filtrar por categoría">
            <Label className="text-sm font-medium">Filtrar por categoría</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
                aria-pressed={selectedCategory === "all"}
                aria-label="Mostrar todas las categorías"
              >
                Todas
              </Button>
              <Button
                variant={selectedCategory === "Experiencias personales" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("Experiencias personales")}
                aria-pressed={selectedCategory === "Experiencias personales"}
                className={selectedCategory === "Experiencias personales" ? "" : "border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:text-purple-300 dark:hover:bg-purple-900/20"}
              >
                Experiencias personales
              </Button>
              <Button
                variant={selectedCategory === "Preguntas y respuestas" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("Preguntas y respuestas")}
                aria-pressed={selectedCategory === "Preguntas y respuestas"}
                className={selectedCategory === "Preguntas y respuestas" ? "" : "border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-300 dark:hover:bg-blue-900/20"}
              >
                Preguntas y respuestas
              </Button>
              <Button
                variant={selectedCategory === "Recursos útiles" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("Recursos útiles")}
                aria-pressed={selectedCategory === "Recursos útiles"}
                className={selectedCategory === "Recursos útiles" ? "" : "border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-300 dark:hover:bg-green-900/20"}
              >
                Recursos útiles
              </Button>
              <Button
                variant={selectedCategory === "Apoyo emocional" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("Apoyo emocional")}
                aria-pressed={selectedCategory === "Apoyo emocional"}
                className={selectedCategory === "Apoyo emocional" ? "" : "border-pink-200 text-pink-700 hover:bg-pink-50 dark:border-pink-800 dark:text-pink-300 dark:hover:bg-pink-900/20"}
              >
                Apoyo emocional
              </Button>
              <Button
                variant={selectedCategory === "Tecnología y prótesis" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("Tecnología y prótesis")}
                aria-pressed={selectedCategory === "Tecnología y prótesis"}
                className={selectedCategory === "Tecnología y prótesis" ? "" : "border-orange-200 text-orange-700 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-300 dark:hover:bg-orange-900/20"}
              >
                Tecnología y prótesis
              </Button>
              <Button
                variant={selectedCategory === "Otros" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("Otros")}
                aria-pressed={selectedCategory === "Otros"}
                className={selectedCategory === "Otros" ? "" : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"}
              >
                Otros
              </Button>
            </div>
          </div>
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
            {searchQuery || selectedCategory !== "all" 
              ? `Resultados ${selectedCategory !== "all" ? `- ${selectedCategory}` : ""} (${filteredPosts.length})` 
              : "Publicaciones Recientes"}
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

                  <CardFooter className="flex items-center justify-between">
                    <div className="flex items-center gap-3">

                      {/* LIKE BUTTON */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          togglePostLike(post.id, currentUser?.id);
                          loadPosts();
                        }}
                        className="flex items-center gap-1"
                        >
                          {hasUserLikedPost(post.id, currentUser?.id)? "❤️" : "🤍" }
                          {getPostLikesCount(post.id)}
                        </Button>

                        {/*SAVE BUTTON */}
                        <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          toggleSavedPost(post.id, currentUser?.id);
                          loadPosts();
                        }}
                        className="flex items-center gap-1"
                        >
                          {hasUserSavedPost(post.id, currentUser?.id)? "📌 Guardado" : "📌 Guardar"}
                        </Button>
                    </div>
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
