import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import Navbar from "@/components/Navbar";
import { ArrowLeft, Calendar, MessageSquare, Send } from "lucide-react";
import { getPostById, getCommentsByPost, addComment, getCurrentUser, logout, Comment, Post } from "@/lib/storage";
import { toast } from "sonner";

const PostDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/auth?mode=login");
      return;
    }
    setCurrentUser(user);
    
    if (id) {
      const foundPost = getPostById(id);
      if (foundPost) {
        setPost(foundPost);
        loadComments(id);
      } else {
        toast.error("Publicación no encontrada");
        navigate("/dashboard");
      }
    }
  }, [id, navigate]);

  const loadComments = (postId: string) => {
    const postComments = getCommentsByPost(postId);
    setComments(postComments);
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    toast.success("Sesión cerrada exitosamente");
    navigate("/");
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      toast.error("Por favor escribe un comentario");
      return;
    }

    if (!currentUser || !id) {
      toast.error("Error al agregar comentario");
      return;
    }

    const comment: Comment = {
      id: Date.now().toString(),
      postId: id,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      content: newComment.trim(),
      createdAt: new Date().toISOString(),
    };

    addComment(comment);
    toast.success("Comentario agregado");
    setNewComment("");
    loadComments(id);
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

  if (!post) {
    return (
      <div className="min-h-screen">
        <Navbar isAuthenticated={true} onLogout={handleLogout} />
        <div className="container-custom py-12 text-center">
          <p className="text-muted-foreground">Cargando publicación...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar isAuthenticated={true} onLogout={handleLogout} />
      
      <main className="container-custom py-6 sm:py-8 px-4">
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-4 sm:mb-6 text-sm sm:text-base" aria-label="Volver al foro">
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Volver al Foro
          </Button>
        </Link>

        {/* Post Content */}
        <Card className="mb-6 sm:mb-8 shadow-elevated border-none">
          <CardHeader>
            <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
              {post.category}
            </Badge>
            <CardTitle className="mt-3 sm:mt-4 text-2xl sm:text-3xl">{post.title}</CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-2 text-sm sm:text-base mt-2">
              <span>Por <strong>{post.authorName}</strong></span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {new Date(post.createdAt).toLocaleDateString('es-ES', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none dark:prose-invert">
              <p className="whitespace-pre-wrap text-foreground leading-relaxed text-sm sm:text-base">
                {post.content}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Comments Section */}
        <Card className="shadow-medium border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl md:text-2xl">
              <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              Comentarios ({comments.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="space-y-3">
              <Label htmlFor="new-comment" className="text-sm sm:text-base font-semibold">
                Agregar un comentario
              </Label>
              <Textarea
                id="new-comment"
                placeholder="Comparte tu opinión o experiencia..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={4}
                className="resize-none text-sm sm:text-base"
                aria-label="Escribe tu comentario"
              />
              <Button type="submit" aria-label="Enviar comentario" className="w-full sm:w-auto text-sm sm:text-base">
                <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                Comentar
              </Button>
            </form>

            <Separator />

            {/* Comments List */}
            <div className="space-y-4 sm:space-y-6">
              {comments.length === 0 ? (
                <p className="text-center text-sm sm:text-base text-muted-foreground py-6 sm:py-8">
                  No hay comentarios aún. ¡Sé el primero en comentar!
                </p>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="border-l-2 border-primary/30 pl-3 sm:pl-4 py-2">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 mb-2">
                      <span className="font-semibold text-xs sm:text-sm">{comment.authorName}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString('es-ES', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-foreground whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default PostDetail;
