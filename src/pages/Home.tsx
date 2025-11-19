import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Navbar from "@/components/Navbar";
import { Heart, Users, MessageCircle, ArrowRight } from "lucide-react";
import { getPosts, Post, initializeStorage } from "@/lib/storage";
import heroImage from "@/assets/GrupoForo.png";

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
      <section className="gradient-hero py-20 text-white" role="banner">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="mb-6 text-4xl font-bold sm:text-5xl lg:text-6xl">
              Cada historia deja huella
              </h1>
              <p className="mb-8 text-xl sm:text-2xl opacity-95">
              Explora, Comparte y Construye un espacio digital sin barreras
              </p>
              <div className="flex flex-col gap-4 sm:flex-row lg:justify-start sm:justify-center">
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
            <div className="flex justify-center lg:justify-end">
              <img 
                src={heroImage} 
                alt="Comunidad unida - Personas conectadas compartiendo experiencias" 
                className="w-full max-w-md lg:max-w-lg rounded-lg"
              />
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
      <section className="py-16" aria-labelledby="recent-posts-heading">
        <div className="container-custom">
          <h2 id="recent-posts-heading" className="mb-8 text-3xl font-bold text-center">
            Publicaciones Recientes
          </h2>
          <div className="mb-8">
            <Carousel className="w-full max-w-5xl mx-auto">
              <CarouselContent>
                {recentPosts.map((post) => (
                  <CarouselItem key={post.id} className="md:basis-1/2 lg:basis-1/3">
                    <div className="p-2">
                      <Card className="shadow-medium hover:shadow-elevated transition-smooth border-none">
                        <CardHeader>
                          <Badge className={getCategoryColor(post.category)} aria-label={`Categoría: ${post.category}`}>
                            {post.category}
                          </Badge>
                          <CardTitle className="mt-3 line-clamp-2">{post.title}</CardTitle>
                          <CardDescription>
                            Por {post.authorName} · {new Date(post.createdAt).toLocaleDateString('es-ES', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground line-clamp-3">
                            {post.content.substring(0, 120)}...
                          </p>
                        </CardContent>
                        <CardFooter>
                          <Link to="/auth?mode=login" className="w-full">
                            <Button variant="ghost" className="w-full" aria-label={`Leer más sobre ${post.title}`}>
                              Leer Más
                              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                            </Button>
                          </Link>
                        </CardFooter>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
          <div className="text-center">
            <Link to="/auth?mode=register">
              <Button size="lg" aria-label="Únete para ver todas las publicaciones">
                Únete para Ver Más
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-muted/30" aria-labelledby="about-heading">
        <div className="container-custom">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="about-heading" className="mb-6 text-3xl font-bold">
              Sobre Nosotros
            </h2>
            <p className="text-lg text-muted-foreground mb-4">
              En <strong>DigiForum</strong>, creemos que cada historia merece ser escuchada.
              Este es un espacio seguro y empático creado para personas que viven con la ausencia de extremidades,
              donde encontrarás comprensión, apoyo y recursos que realmente marcan la diferencia.
            </p>
            <p className="text-lg text-muted-foreground mb-6">
              Nuestra misión es construir una comunidad donde compartir experiencias sea una fuente de fuerza y esperanza. 
              Aquí podrás aprender, conectar y avanzar junto a quienes entienden tu camino.
            </p>

            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" variant="default">
                  Conocer al Equipo
                  <Users className="ml-2 h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl">Nuestro Equipo</DialogTitle>
                  <DialogDescription>
                    Conoce a las personas detrás de DigiForum
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-6 md:grid-cols-3 mt-4">
                  <Card className="shadow-soft">
                    <CardHeader className="text-center">
                      <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-10 w-10 text-primary" />
                      </div>
                      <CardTitle>Marcelo Diaz</CardTitle>
                      <CardDescription>Project Manager / Diseñador UI/UX</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <p className="text-sm text-muted-foreground">
                        Responsable de coordinar la planificación y el avance general del proyecto, asegurando una comunicación efectiva entre los miembros del equipo y el cumplimiento de los objetivos establecidos. Como Diseñador UI/UX, se encarga de la experiencia visual, la usabilidad y la maquetación conceptual del sistema. 
                        Su contribución incluye la creación de prototipos, el diseño de estructuras visuales, la elaboración de wireframes y la validación de la experiencia de usuario, garantizando que DigiForum sea una plataforma intuitiva, moderna y fácil de usar.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="shadow-soft">
                    <CardHeader className="text-center">
                      <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-secondary/10 flex items-center justify-center">
                        <Users className="h-10 w-10 text-secondary" />
                      </div>
                      <CardTitle>Jonathan Mendez</CardTitle>
                      <CardDescription>Desarrollador Full Stack / Ingeniero de Sistemas</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <p className="text-sm text-muted-foreground">
                        Miembro encargado del desarrollo técnico integral del proyecto. Su labor incluye la implementación de interfaces, la programación del backend, el diseño y gestión de la base de datos, así como la realización de pruebas técnicas e integraciones esenciales. 
                        Además, lidera el despliegue general del sistema DigiForum, transformando los prototipos y requerimientos en un producto funcional, estable y completamente operativo.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="shadow-soft">
                    <CardHeader className="text-center">
                      <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-accent/10 flex items-center justify-center">
                        <Users className="h-10 w-10 text-accent-foreground" />
                      </div>
                      <CardTitle>Juan Esteban Rojas</CardTitle>
                      <CardDescription>UX Researcher / UX Analyst</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <p className="text-sm text-muted-foreground">
                        Encargado de investigar, analizar y comprender de forma profunda las necesidades, comportamientos y expectativas de los usuarios finales. Realiza evaluaciones de usabilidad, entrevistas y análisis de interacción, proporcionando información basada en evidencia que orienta decisiones clave de diseño y funcionalidad. 
                        Su contribución garantiza que DigiForum se desarrolle centrado en el usuario y responda adecuadamente a sus necesidades reales.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 sm:py-8 bg-nav-footer px-4" role="contentinfo">
        <div className="container-custom">
          <div className="text-center text-muted-foreground">
            <p className="mb-2 text-sm sm:text-base">
              © {new Date().getFullYear()} DigiForum - Tu comunidad digital. Un espacio de apoyo y conexión.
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
