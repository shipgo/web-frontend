import { lazy } from "react";
import { Route, Switch } from "wouter";

// Un chunk por página (se importa cada una, no un índice): abrir la lista no baja
// Mapbox GL. El `Suspense` está en `routes/index.jsx`.
const ListaViajes = lazy(() => import("@features/viajes/pages/ListaViajes"));
const CrearViaje = lazy(() => import("@features/viajes/pages/CrearViaje"));
const EditarViaje = lazy(() => import("@features/viajes/pages/EditarViaje"));
const DetalleViaje = lazy(() => import("@features/viajes/pages/DetalleViaje"));

const ViajesRoutes = () => (
  <Switch>
    <Route path="/" component={ListaViajes} />
    <Route path="/crear" component={CrearViaje} />
    <Route path="/:id/editar" component={EditarViaje} />
    <Route path="/:id" component={DetalleViaje} />
  </Switch>
);

export default ViajesRoutes;
