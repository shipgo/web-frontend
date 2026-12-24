import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { Router } from 'wouter';
import { memoryLocation } from 'wouter/memory-location';

vi.mock('@features/envios/pages/ListaEnvios', () => ({ default: () => <div>Lista de envíos</div> }));
vi.mock('@features/envios/pages/CrearEnvios', () => ({ default: () => <div>Crear envío</div> }));
vi.mock('@features/envios/pages/EditarEnvio', () => ({ default: () => <div>Editar envío</div> }));
vi.mock('@features/envios/pages/DetalleEnvio', () => ({ default: () => <div>Detalle de envío</div> }));
vi.mock('@features/envios/pages/EtiquetaEnvio', () => ({ default: () => <div>Etiqueta</div> }));
vi.mock('@features/viajes/pages/ListaViajes', () => ({ default: () => <div>Lista de viajes</div> }));
vi.mock('@features/viajes/pages/CrearViaje', () => ({ default: () => <div>Crear viaje</div> }));
vi.mock('@features/viajes/pages/EditarViaje', () => ({ default: () => <div>Editar viaje</div> }));
vi.mock('@features/viajes/pages/DetalleViaje', () => ({ default: () => <div>Detalle de viaje</div> }));

import EnviosRoutes from './envios.routes';
import ViajesRoutes from './viajes.routes';

const renderEn = (Routes, path) =>
  render(
    <Router hook={memoryLocation({ path }).hook}>
      <Suspense fallback={null}>
        <Routes />
      </Suspense>
    </Router>,
  );

describe('rutas con carga diferida por página', () => {
  it.each([
    [EnviosRoutes, '/', 'Lista de envíos'],
    [EnviosRoutes, '/crear', 'Crear envío'],
    [EnviosRoutes, '/editar/5', 'Editar envío'],
    [EnviosRoutes, '/5/etiqueta', 'Etiqueta'],
    [EnviosRoutes, '/5', 'Detalle de envío'],
    [ViajesRoutes, '/', 'Lista de viajes'],
    [ViajesRoutes, '/crear', 'Crear viaje'],
    [ViajesRoutes, '/5/editar', 'Editar viaje'],
    [ViajesRoutes, '/5', 'Detalle de viaje'],
  ])('caso %#', async (Routes, path, texto) => {
    renderEn(Routes, path);
    expect(await screen.findByText(texto)).toBeInTheDocument();
  });
});
