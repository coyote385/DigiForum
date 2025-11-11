import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { Heart, Users, MessageCircle, ArrowRight } from "lucide-react";
import { getPosts, Post, initializeStorage } from "@/lib/storage";

const Home = () => {
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);

  useEffect(() => {
    initializeStorage();
    const posts = getPosts().slice(0, 3);
    setRecentPosts(posts);
  }, []);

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
      <Navbar isAuthenticated={false} />
      
      {/* Hero Section */}
      <section className="gradient-hero py-12 sm:py-16 md:py-20 text-white px-4" role="banner">
        <div className="container-custom">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-4 sm:mb-6 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold">
              Aquí tu historia tiene voz
            </h1>
            <p className="mb-6 sm:mb-8 text-lg sm:text-xl md:text-2xl opacity-95">
              Conecta, comparte y crece con otros que entienden tu camino
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link to="/auth?mode=register">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto text-lg" aria-label="Crear una cuenta nueva">
                  Crear Cuenta
                  <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/auth?mode=login">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg bg-white/10 hover:bg-white/20 text-white border-white/30" aria-label="Iniciar sesión">
                  Iniciar Sesión
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 bg-muted/30 px-4" aria-labelledby="features-heading">
        <div className="container-custom">
          <h2 id="features-heading" className="sr-only">Características de nuestra comunidad</h2>
          <div className="grid gap-6 sm:gap-8 md:grid-cols-3">
            <Card className="shadow-soft border-none">
              <CardHeader>
                <Heart className="h-10 w-10 sm:h-12 sm:w-12 text-primary mb-3 sm:mb-4" aria-hidden="true" />
                <CardTitle className="text-lg sm:text-xl">Apoyo Mutuo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Una comunidad empática donde cada experiencia suma y cada voz importa.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft border-none">
              <CardHeader>
                <Users className="h-10 w-10 sm:h-12 sm:w-12 text-secondary mb-3 sm:mb-4" aria-hidden="true" />
                <CardTitle className="text-lg sm:text-xl">Conexión Real</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Comparte con personas que realmente comprenden tu situación y desafíos.
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-soft border-none">
              <CardHeader>
                <MessageCircle className="h-10 w-10 sm:h-12 sm:w-12 text-accent-foreground mb-3 sm:mb-4" aria-hidden="true" />
                <CardTitle className="text-lg sm:text-xl">Intercambio de Recursos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Accede a información, consejos y recursos compartidos por la comunidad.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Recent Posts Section */}
      <section className="py-12 sm:py-16 px-4" aria-labelledby="recent-posts-heading">
        <div className="container-custom">
          <h2 id="recent-posts-heading" className="mb-6 sm:mb-8 text-2xl sm:text-3xl font-bold text-center">
            Publicaciones Recientes
          </h2>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 mb-6 sm:mb-8">
            {recentPosts.map((post) => (
              <Card key={post.id} className="shadow-medium hover:shadow-elevated transition-smooth border-none">
                <CardHeader>
                  <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
                    {post.category}
                  </Badge>
                  <CardTitle className="mt-3 line-clamp-2 text-lg sm:text-xl">{post.title}</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Por {post.authorName} · {new Date(post.createdAt).toLocaleDateString('es-ES', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm sm:text-base text-muted-foreground line-clamp-3">
                    {post.content.substring(0, 120)}...
                  </p>
                </CardContent>
                <CardFooter>
                  <Link to="/auth?mode=login" className="w-full">
                    <Button variant="ghost" className="w-full text-sm sm:text-base" aria-label={`Leer más sobre ${post.title}`}>
                      Leer Más
                      <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
          <div className="text-center">
            <Link to="/auth?mode=register">
              <Button size="lg" className="w-full sm:w-auto" aria-label="Únete para ver todas las publicaciones">
                Únete para Ver Más
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-12 sm:py-16 bg-muted/30 px-4" aria-labelledby="about-heading">
        <div className="container-custom">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="about-heading" className="mb-4 sm:mb-6 text-2xl sm:text-3xl font-bold">
              Sobre Nosotros
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground mb-3 sm:mb-4">
              <strong>Extremidades Conectadas</strong> es un espacio seguro creado para personas que viven con 
              ausencia de extremidades. Aquí encontrarás apoyo, comprensión y recursos valiosos.
            </p>
            <p className="text-base sm:text-lg text-muted-foreground">
              Nuestra misión es construir una comunidad donde cada persona pueda compartir su historia, 
              aprender de otros y encontrar el apoyo que necesita en cada etapa de su camino.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 sm:py-8 bg-nav-footer px-4" role="contentinfo">
        <div className="container-custom">
          <div className="text-center text-muted-foreground">
            <p className="mb-2 text-sm sm:text-base">
              © 2024 Extremidades Conectadas. Un espacio de apoyo y conexión.
            </p>
            <p className="text-xs sm:text-sm">
              Hecho con{" "}
              <Heart className="inline h-4 w-4 text-destructive" aria-label="amor" />{" "}
              para nuestra comunidad
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
