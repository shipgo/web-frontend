import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders';
import PageBreadcrumbsHeader from './PageBreadcrumbsHeader';

describe('PageBreadcrumbsHeader (FE-38: entidad con teclado)', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  const renderIt = () =>
    renderWithProviders(
      <PageBreadcrumbsHeader entidad="Envíos" entidadHref="/envios" accion="Detalle de envío" />,
      { route: '/envios/9' },
    );

  it('la entidad es un enlace dentro del título, alcanzable con Tab y activable con Enter', async () => {
    const user = userEvent.setup();
    renderIt();
    const enlace = screen.getByRole('link', { name: 'Envíos' });

    expect(screen.getByRole('heading', { level: 2, name: 'Envíos' })).toContainElement(enlace);
    expect(enlace).toHaveAttribute('href', '/envios');

    await user.tab();
    expect(enlace).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(window.location.pathname).toBe('/envios');
  });

  it('sin violaciones de axe', async () => {
    const { container } = renderIt();

    const { violations } = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    });

    expect(violations).toEqual([]);
  });
});
