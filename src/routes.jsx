import { lazy } from "react";

//const Dashboard = lazy(() => import("./pages/Dashboard.jsx")); // default export
const Register = lazy(() => import("./pages/Register.jsx")); // default export
const MovieList = lazy(() => import("./pages/MovieList.jsx")); // default export
const AddMovies = lazy(() => import("./pages/AddMovies.jsx")); // default export
const Favorites = lazy(() => import("./pages/Favorites.jsx")); // default export
const Detail = lazy(() => import("./components/Detail.jsx")); // <-- новый компонент

/*const Contact = lazy(() =>
  import("./pages/Contact.jsx").then((mod) => ({ default: mod.Contact })),
);*/
/*  { path: "/dashboard", element: <Dashboard /> },*/

const Login = lazy(() => import("./pages/Login.jsx")); // default export

export const routes = [
  { path: "/login", element: <Login /> },
  { path: "/", element: <MovieList /> },
  { path: "/movies", element: <MovieList /> },
  { path: "/moviesadd", element: <AddMovies /> },
  { path: "/favorites", element: <Favorites /> },
  { path: "/register", element: <Register /> },
  { path: "/movie/:id", element: <Detail /> },
];
