import { BrowserRouter, Routes, Route } from "react-router-dom";

import Welcome from "../pages/Welcome/Welcome";
import Dashboard from "../pages/Dashboard/Dashboard";
import Perfil from "../pages/Dashboard/Perfil";
import Login from "../pages/Welcome/Login";
import Register from "../pages/Welcome/Register";
import Contacto from "../pages/Dashboard/Contacto";
import Configuracion from "../pages/Dashboard/Configuracion";
import Archivos from "../pages/Dashboard/MisArchivos";
import PrivacyPolicy from "../pages/Legal/PrivacyPolicy";
import TermsOfUse from "../pages/Legal/TermsOfUse";
import AdminTrap from "../pages/Security/AdminTrap";
import NotFound from "../pages/Security/NotFound";
import { ROUTES } from "./routeConfig";

const TRAP_PATHS = [
  "/admin",
  "/admin/*",
  "/administrator",
  "/administrator/*",
  "/wp-admin",
  "/wp-admin/*",
  "/wp-login.php",
  "/phpmyadmin",
  "/phpmyadmin/*",
  "/panel",
  "/root",
  "/.env",
  "/config",
  "/api",
  "/api/*",
  "/dashboard",
  "/login",
  "/register",
];

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<Welcome />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />

        {/* Rutas protegidas/ofuscadas del espacio de trabajo */}
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
        <Route path={ROUTES.PERFIL} element={<Perfil />} />
        <Route path={ROUTES.CONTACTO} element={<Contacto />} />
        <Route path={ROUTES.CONFIGURACION} element={<Configuracion />} />
        <Route path={ROUTES.ARCHIVOS} element={<Archivos />} />
        <Route path={ROUTES.PRIVACIDAD} element={<PrivacyPolicy />} />
        <Route path={ROUTES.TERMINOS} element={<TermsOfUse />} />

        {/* Trampa para curiosos y bots escaneando rutas típicas */}
        {TRAP_PATHS.map((path) => (
          <Route key={path} path={path} element={<AdminTrap />} />
        ))}

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
