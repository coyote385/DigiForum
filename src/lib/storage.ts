// Tipos de datos
export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  password: string;
  amputationType?: string;
  dateOfBirth?: string;
  profilePhoto?: string;
  registeredAt: string;
}

export interface Post {
  id: string;
  title: string;
  category: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

// Inicialización de datos de ejemplo
export const initializeStorage = () => {
  if (!localStorage.getItem("users")) {
    const sampleUsers: User[] = [
      {
        id: "1",
        email: "maria@ejemplo.com",
        username: "maria_fuerte",
        fullName: "María García",
        password: "password123",
        amputationType: "Pierna",
        registeredAt: "2024-01-15T10:00:00Z",
      },
      {
        id: "2",
        email: "carlos@ejemplo.com",
        username: "carlos_activo",
        fullName: "Carlos Rodríguez",
        password: "password123",
        amputationType: "Brazo",
        registeredAt: "2024-02-20T14:30:00Z",
      },
      {
        id: "3",
        email: "ana@ejemplo.com",
        username: "ana_valiente",
        fullName: "Ana Martínez",
        password: "password123",
        amputationType: "Mano",
        registeredAt: "2024-03-10T09:15:00Z",
      },
    ];
    localStorage.setItem("users", JSON.stringify(sampleUsers));
  }

  if (!localStorage.getItem("posts")) {
    const samplePosts: Post[] = [
      {
        id: "1",
        title: "Mi primer día con prótesis",
        category: "Experiencias personales",
        content: "Hoy fue un día increíble. Después de meses de espera, finalmente pude probar mi nueva prótesis. Al principio fue extraño, pero el equipo médico fue muy paciente conmigo. Lo más emocionante fue dar mis primeros pasos sin muletas. Sé que queda mucho trabajo de rehabilitación, pero estoy muy motivada.",
        authorId: "1",
        authorName: "María García",
        createdAt: "2024-11-01T10:30:00Z",
      },
      {
        id: "2",
        title: "¿Recomendaciones de fisioterapeutas especializados?",
        category: "Preguntas y respuestas",
        content: "Hola a todos. Estoy buscando fisioterapeutas con experiencia en amputaciones de brazo en la zona de Madrid. ¿Alguien puede recomendar algún profesional o centro? Agradezco cualquier información.",
        authorId: "2",
        authorName: "Carlos Rodríguez",
        createdAt: "2024-11-02T15:45:00Z",
      },
      {
        id: "3",
        title: "Recursos gratuitos online para ejercicios en casa",
        category: "Recursos útiles",
        content: "Quiero compartir algunos recursos que me han sido muy útiles durante mi recuperación. En YouTube encontré varios canales con ejercicios adaptados, y hay apps gratuitas de meditación que me ayudan con el aspecto emocional. También la biblioteca virtual de mi ciudad tiene libros sobre el tema. ¿Conocen otros recursos?",
        authorId: "3",
        authorName: "Ana Martínez",
        createdAt: "2024-11-03T09:20:00Z",
      },
      {
        id: "4",
        title: "Aceptando mi nueva realidad",
        category: "Apoyo emocional",
        content: "Han pasado 6 meses desde mi accidente y algunos días son más difíciles que otros. Hay momentos en los que me siento frustrada, pero estar en esta comunidad me recuerda que no estoy sola. Gracias a todos por compartir sus historias, me dan fuerza para seguir adelante.",
        authorId: "1",
        authorName: "María García",
        createdAt: "2024-11-04T14:10:00Z",
      },
      {
        id: "5",
        title: "Nuevas tecnologías en prótesis biónicas",
        category: "Tecnología y prótesis",
        content: "Acabo de leer sobre los últimos avances en prótesis biónicas controladas por pensamiento. Aunque todavía son costosas y están en fase experimental, es emocionante ver cómo la tecnología avanza. ¿Alguien ha tenido experiencia con prótesis tecnológicamente avanzadas?",
        authorId: "2",
        authorName: "Carlos Rodríguez",
        createdAt: "2024-11-05T11:00:00Z",
      },
    ];
    localStorage.setItem("posts", JSON.stringify(samplePosts));
  }

  if (!localStorage.getItem("comments")) {
    const sampleComments: Comment[] = [
      {
        id: "1",
        postId: "1",
        authorId: "2",
        authorName: "Carlos Rodríguez",
        content: "¡Felicidades María! Es un gran paso. La adaptación lleva tiempo pero vale la pena.",
        createdAt: "2024-11-01T12:00:00Z",
      },
      {
        id: "2",
        postId: "1",
        authorId: "3",
        authorName: "Ana Martínez",
        content: "Qué emocionante! Recuerdo mi primer día también. Ánimo con la rehabilitación.",
        createdAt: "2024-11-01T14:30:00Z",
      },
      {
        id: "3",
        postId: "4",
        authorId: "2",
        authorName: "Carlos Rodríguez",
        content: "Estamos aquí para apoyarnos mutuamente. Los días difíciles son parte del proceso.",
        createdAt: "2024-11-04T16:00:00Z",
      },
    ];
    localStorage.setItem("comments", JSON.stringify(sampleComments));
  }
};

// Funciones para gestionar usuarios
export const getUsers = (): User[] => {
  const users = localStorage.getItem("users");
  return users ? JSON.parse(users) : [];
};

export const addUser = (user: User) => {
  const users = getUsers();
  users.push(user);
  localStorage.setItem("users", JSON.stringify(users));
};

export const getCurrentUser = (): User | null => {
  const currentUserId = localStorage.getItem("currentUser");
  if (!currentUserId) return null;
  const users = getUsers();
  return users.find(u => u.id === currentUserId) || null;
};

export const setCurrentUser = (userId: string) => {
  localStorage.setItem("currentUser", userId);
};

export const logout = () => {
  localStorage.removeItem("currentUser");
};

// Funciones para gestionar publicaciones
export const getPosts = (): Post[] => {
  const posts = localStorage.getItem("posts");
  return posts ? JSON.parse(posts) : [];
};

export const addPost = (post: Post) => {
  const posts = getPosts();
  posts.unshift(post);
  localStorage.setItem("posts", JSON.stringify(posts));
};

export const getPostById = (id: string): Post | null => {
  const posts = getPosts();
  return posts.find(p => p.id === id) || null;
};

export const getPostsByAuthor = (authorId: string): Post[] => {
  const posts = getPosts();
  return posts.filter(p => p.authorId === authorId);
};

// Funciones para gestionar comentarios
export const getComments = (): Comment[] => {
  const comments = localStorage.getItem("comments");
  return comments ? JSON.parse(comments) : [];
};

export const getCommentsByPost = (postId: string): Comment[] => {
  const comments = getComments();
  return comments.filter(c => c.postId === postId);
};

export const addComment = (comment: Comment) => {
  const comments = getComments();
  comments.push(comment);
  localStorage.setItem("comments", JSON.stringify(comments));
};
