import { lazy } from "react";
import { Route, Switch } from "wouter";

// Un chunk por página (se importa cada una, no un índice): abrir la lista no baja
// el alta, la edición ni el mapa. El `Suspense` está en `routes/index.jsx`.
const ListaEnvios = lazy(() => import("@features/envios/pages/ListaEnvios"));
const CrearEnvios = lazy(() => import("@features/envios/pages/CrearEnvios"));
const EditarEnvio = lazy(() => import("@features/envios/pages/EditarEnvio"));
const DetalleEnvio = lazy(() => import("@features/envios/pages/DetalleEnvio"));
const EtiquetaEnvio = lazy(() => import("@features/envios/pages/EtiquetaEnvio"));

const EnviosRoutes = () => (
  <Switch>
    <Route path="/" component={ListaEnvios} />
    <Route path="/crear" component={CrearEnvios} />
    <Route path="/editar/:id" component={EditarEnvio} />
    <Route path="/:id/etiqueta" component={EtiquetaEnvio} />
    <Route path="/:id" component={DetalleEnvio} />
  </Switch>
);

export default EnviosRoutes;
