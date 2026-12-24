import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '../../test/renderWithProviders';

const mobile = { value: false };
vi.mock('@hooks/useIsMobile', () => ({
  useIsMobile: () => mobile.value,
  MOBILE_QUERY: '',
}));

vi.mock('wouter', () => ({
  Link: ({ children }) => children,
  useLocation: () => ['/', vi.fn()],
}));

import ResponsiveList from './ResponsiveList';
import ListCard from './ListCard';
import FilterSheet from './FilterSheet';
import PageHeader from './PageHeader';
import PageBreadcrumbsHeader from './PageBreadcrumbsHeader';
import StickyActionBar from './StickyActionBar';
import ResponsiveModal from './ResponsiveModal';
import RowActionsMenu from './RowActionsMenu';
import ResultsCounter from './ResultsCounter';
import {
  DetailSections,
  DetailSummaryCard,
  FiltersCard,
  InfoItem,
  ListContainer,
  ListFooter,
  QuickFilterChip,
} from './index';

beforeEach(() => {
  mobile.value = false;
});

const items = [
  { id: 1, codigo: 'AAA' },
  { id: 2, codigo: 'BBB' },
];

const renderList = (props = {}) =>
  renderWithProviders(
    <ResponsiveList
      items={items}
      selectedIds={new Set([2])}
      onToggle={props.onToggle}
      renderCard={
        props.noCard
          ? undefined
          : (row, { selected, onToggle }) => (
              <ListCard title={row.codigo} selected={selected} onToggle={onToggle} selectLabel={`sel ${row.codigo}`} />
            )
      }
      onEmptyData={props.empty}
    >
      <table data-testid="tabla"><tbody><tr><td>fila</td></tr></tbody></table>
    </ResponsiveList>,
  );

describe('ResponsiveList', () => {
  it('escritorio con renderCard muestra la tabla', () => {
    renderList();
    expect(screen.getByTestId('tabla')).toBeInTheDocument();
    expect(screen.queryAllByTestId('list-card')).toHaveLength(0);
  });

  it('mobile sin renderCard muestra la tabla', () => {
    mobile.value = true;
    renderList({ noCard: true });
    expect(screen.getByTestId('tabla')).toBeInTheDocument();
  });

  it('mobile con renderCard muestra tarjetas con selección', async () => {
    mobile.value = true;
    const onToggle = vi.fn();
    renderList({ onToggle });
    expect(screen.queryByTestId('tabla')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('list-card')).toHaveLength(2);
    expect(screen.getByLabelText('sel BBB')).toBeChecked();
    await userEvent.click(screen.getByLabelText('sel AAA'));
    expect(onToggle).toHaveBeenCalledWith(1);
  });

  it('mobile respeta el estado vacío', () => {
    mobile.value = true;
    renderList({ empty: { show: true, title: 'Nada por acá' } });
    expect(screen.getByText('Nada por acá')).toBeInTheDocument();
    expect(screen.queryAllByTestId('list-card')).toHaveLength(0);
  });

  describe('recarga con tarjetas ya cargadas (mobile)', () => {
    const renderCargando = (extra = {}) =>
      renderWithProviders(
        <ResponsiveList
          items={extra.items ?? items}
          onLoading={{ show: true, description: 'Cargando envíos...' }}
          renderCard={(row) => <ListCard title={row.codigo} />}
        >
          <table data-testid="tabla" />
        </ResponsiveList>,
      );

    it('conserva las tarjetas atenuadas e inertes con un indicador, sin la tarjeta de carga', () => {
      mobile.value = true;
      renderCargando();

      expect(screen.getAllByTestId('list-card')).toHaveLength(2);
      expect(screen.getByTestId('responsive-list-cards')).toHaveAttribute('inert');
      expect(screen.getByTestId('responsive-list-cards').style.opacity).toBe('0.45');
      expect(screen.getByRole('status')).toHaveTextContent('Cargando envíos...');
    });

    it('primera carga (sin tarjetas): tarjetas fantasma, sin tarjeta de carga ni indicador', () => {
      mobile.value = true;
      renderCargando({ items: [] });

      expect(screen.queryAllByTestId('list-card')).toHaveLength(0);
      expect(screen.getAllByTestId('list-card-skeleton')).toHaveLength(6);
      expect(screen.queryByTestId('responsive-list-refreshing')).not.toBeInTheDocument();
      // Se anuncia a lectores de pantalla.
      expect(screen.getByRole('status')).toHaveTextContent('Cargando envíos...');
    });

    it('primera carga con `onLoading.children` propio: respeta el contenido a medida', () => {
      mobile.value = true;
      renderWithProviders(
        <ResponsiveList
          items={[]}
          onLoading={{ show: true, children: <p>carga a medida</p> }}
          renderCard={(row) => <ListCard title={row.codigo} />}
        >
          <table />
        </ResponsiveList>,
      );

      expect(screen.getByText('carga a medida')).toBeInTheDocument();
      expect(screen.queryAllByTestId('list-card-skeleton')).toHaveLength(0);
    });

    it('escritorio: la tabla se conserva atenuada e inerte con un indicador, sin tarjeta de carga', () => {
      renderCargando();

      expect(screen.getByTestId('tabla')).toBeInTheDocument();
      expect(screen.queryAllByTestId('list-card')).toHaveLength(0);
      expect(screen.getByTestId('responsive-list-table')).toHaveAttribute('inert');
      expect(screen.getByTestId('responsive-list-table').style.opacity).toBe('0.45');
      expect(screen.getByRole('status')).toHaveTextContent('Cargando envíos...');
    });

    it('escritorio, primera carga: filas fantasma en lugar de la tabla y de la tarjeta de carga', () => {
      renderCargando({ items: [] });

      expect(screen.queryByTestId('tabla')).not.toBeInTheDocument();
      expect(screen.getByTestId('list-table-skeleton')).toBeInTheDocument();
      expect(screen.queryAllByTestId('list-card-skeleton')).toHaveLength(0);
      expect(screen.getByRole('status')).toHaveTextContent('Cargando envíos...');
    });

    it('escritorio con `onLoading.children` propio: respeta el contenido a medida', () => {
      renderWithProviders(
        <ResponsiveList items={[]} onLoading={{ show: true, children: <p>carga a medida</p> }}>
          <table data-testid="tabla" />
        </ResponsiveList>,
      );

      expect(screen.getByText('carga a medida')).toBeInTheDocument();
      expect(screen.queryByTestId('list-table-skeleton')).not.toBeInTheDocument();
    });

    it('al terminar de cargar las tarjetas vuelven a ser interactivas', () => {
      mobile.value = true;
      renderList();

      expect(screen.getByTestId('responsive-list-cards')).not.toHaveAttribute('inert');
      expect(screen.queryByTestId('responsive-list-refreshing')).not.toBeInTheDocument();
    });
  });
});

describe('FilterSheet', () => {
  const setup = (onClear = vi.fn()) =>
    renderWithProviders(
      <FilterSheet
        search={<input aria-label="buscar" />}
        quickFilters={<button>Pendientes</button>}
        activeCount={2}
        resultsCount={48}
        onClear={onClear}
      >
        <input aria-label="destino" />
      </FilterSheet>,
    );

  it('escritorio muestra todo inline sin botón Filtros', () => {
    setup();
    expect(screen.getByLabelText('destino')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Filtros/ })).not.toBeInTheDocument();
  });

  it('mobile: al abrir la hoja no enfoca ningún campo (no levanta el teclado)', async () => {
    mobile.value = true;
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Filtros (2)' }));
    const campo = await screen.findByLabelText('destino');
    await new Promise((r) => setTimeout(r, 100));
    expect(campo).not.toHaveFocus();
    expect(screen.getByText('Filtros', { selector: 'span' })).toHaveFocus();
  });

  it('mobile abre la hoja, limpia y cierra', async () => {
    mobile.value = true;
    const onClear = vi.fn();
    setup(onClear);
    expect(screen.queryByLabelText('destino')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Filtros (2)' }));
    expect(await screen.findByLabelText('destino')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(onClear).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Ver 48 resultados' }));
    expect(screen.getByRole('button', { name: 'Filtros (2)' })).toBeInTheDocument();
  });
});

describe('PageHeader', () => {
  it('escritorio: botones con texto y Ayuda', () => {
    renderWithProviders(
      <PageHeader
        title="Envíos"
        primaryAction={{ label: 'Crear envío', onClick: () => {} }}
        secondaryActions={[{ label: 'Exportar CSV', onClick: () => {} }]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Crear envío' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exportar CSV' })).toBeInTheDocument();
    expect(screen.getByText('Ayuda')).toBeInTheDocument();
  });

  it('mobile: ícono con aria-label y menú de tres puntos', async () => {
    mobile.value = true;
    const onExport = vi.fn();
    renderWithProviders(
      <PageHeader
        title="Envíos"
        primaryAction={{ label: 'Crear envío', onClick: () => {} }}
        secondaryActions={[{ label: 'Exportar CSV', onClick: onExport }]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Crear envío' })).toBeInTheDocument();
    expect(screen.queryByText('Exportar CSV')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }));
    await userEvent.click(await screen.findByText('Exportar CSV'));
    expect(onExport).toHaveBeenCalled();
    expect(screen.getByText('Envíos')).toBeInTheDocument();
  });
});

describe('Títulos de pantalla en mobile (una sola línea)', () => {
  // `Title` no resuelve `truncate`: "Crear mantenimiento" se partía en dos líneas en 390 px.
  const unaLinea = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

  it('PageBreadcrumbsHeader: una línea con puntos suspensivos y 24 px', () => {
    mobile.value = true;
    renderWithProviders(<PageBreadcrumbsHeader entidad="Mantenimientos" accion="Crear mantenimiento" />);
    const titulo = screen.getByRole('heading', { name: 'Crear mantenimiento' });
    expect(titulo).toHaveStyle(unaLinea);
  });

  it('PageHeader: una línea con puntos suspensivos', () => {
    mobile.value = true;
    renderWithProviders(<PageHeader title="Configurá tu empresa" />);
    expect(screen.getByRole('heading', { name: 'Configurá tu empresa' })).toHaveStyle(unaLinea);
  });

  it('PageHeader en escritorio no se trunca', () => {
    renderWithProviders(<PageHeader title="Configurá tu empresa" />);
    expect(screen.getByRole('heading', { name: 'Configurá tu empresa' })).not.toHaveStyle({
      whiteSpace: 'nowrap',
    });
  });
});

describe('StickyActionBar', () => {
  it('ejecuta la acción primaria y muestra el menú', async () => {
    const onClick = vi.fn();
    const onDelete = vi.fn();
    renderWithProviders(
      <StickyActionBar label="Guardar" onClick={onClick} actions={[{ label: 'Eliminar', color: 'red', onClick: onDelete }]} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onClick).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Más acciones' }));
    await userEvent.click(await screen.findByText('Eliminar'));
    expect(onDelete).toHaveBeenCalled();
  });

  it('sin acciones secundarias no muestra el menú', () => {
    renderWithProviders(<StickyActionBar label="Guardar" />);
    expect(screen.queryByRole('button', { name: 'Más acciones' })).not.toBeInTheDocument();
  });
});

describe('ResponsiveModal', () => {
  it('escritorio usa dialog de Modal', () => {
    renderWithProviders(<ResponsiveModal opened onClose={() => {}} title="Hola">contenido</ResponsiveModal>);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('contenido')).toBeInTheDocument();
  });

  it('mobile usa Drawer inferior', () => {
    mobile.value = true;
    renderWithProviders(<ResponsiveModal opened onClose={() => {}} title="Hola">contenido</ResponsiveModal>);
    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(document.querySelector('.mantine-Drawer-content')).toBeInTheDocument();
    expect(document.querySelector('.mantine-Modal-content')).not.toBeInTheDocument();
  });
});

describe('RowActionsMenu mobile', () => {
  it('abre hoja inferior y ejecuta la acción', async () => {
    mobile.value = true;
    const onClick = vi.fn();
    renderWithProviders(<RowActionsMenu actions={[{ label: 'Editar', onClick }]} ariaLabel="Acciones de X" />);
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de X' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByText('Editar'));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('ResultsCounter mobile', () => {
  it('una línea compacta', () => {
    mobile.value = true;
    renderWithProviders(<ResultsCounter amount={48} limit={10} currentPage={1} />);
    expect(screen.getByText(/Mostrando 1–10 de 48/)).toBeInTheDocument();
  });

  it('primera carga (sin total todavía): esqueleto, no «Sin resultados»', () => {
    mobile.value = true;
    renderWithProviders(<ResultsCounter amount={undefined} isLoading />);
    expect(screen.queryByText('Sin resultados')).not.toBeInTheDocument();
  });

  it('recarga con el total anterior retenido: mantiene el contador', () => {
    mobile.value = true;
    renderWithProviders(<ResultsCounter amount={48} limit={10} currentPage={2} isLoading />);
    expect(screen.getByText(/Mostrando 11–20 de 48/)).toBeInTheDocument();
  });

  it('al cambiar de página avisa a la pantalla y vuelve al inicio de la página', async () => {
    mobile.value = true;
    const onPageChange = vi.fn();
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderWithProviders(
      <ResultsCounter amount={48} limit={10} currentPage={1} onPageChange={onPageChange} totalPages={5} />,
    );

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
    scrollTo.mockRestore();
  });
});

describe('FilterSheet sin campos secundarios', () => {
  it('mobile: no hay botón "Filtros"', () => {
    mobile.value = true;
    renderWithProviders(
      <FilterSheet search={<input aria-label="buscar" />}>{false}</FilterSheet>,
    );
    expect(screen.getByLabelText('buscar')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Filtros/ })).not.toBeInTheDocument();
    expect(screen.queryByTestId('quick-filters')).not.toBeInTheDocument();
  });

  it('mobile: una lista de chips vacía no dibuja la fila', () => {
    mobile.value = true;
    renderWithProviders(<FilterSheet search={<input />} quickFilters={[]} />);
    expect(screen.queryByTestId('quick-filters')).not.toBeInTheDocument();
  });
});

describe('FiltersCard', () => {
  it.each([false, true])('agrupa los filtros en un `<search>` (mobile: %s)', (esMobile) => {
    mobile.value = esMobile;
    renderWithProviders(
      <FiltersCard search={<input aria-label="buscar" />} activeCount={1}>
        <input aria-label="marca" />
      </FiltersCard>,
    );
    // jsdom todavía no le asigna el rol `search` al elemento `<search>`.
    expect(screen.getByLabelText('buscar').closest('search')).toBeInTheDocument();
    expect(Boolean(screen.queryByRole('button', { name: 'Filtros (1)' }))).toBe(esMobile);
  });

  it('`loading` muestra el velo sobre la tarjeta', () => {
    renderWithProviders(<FiltersCard search={<input />} loading />);
    expect(document.querySelector('.mantine-LoadingOverlay-root')).toBeInTheDocument();
  });
});

describe('QuickFilterChip', () => {
  it('avisa el cambio y en escritorio no fuerza el alto', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <QuickFilterChip checked={false} onChange={onChange}>Choferes</QuickFilterChip>,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Choferes' }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByText('Choferes').closest('label').style.height).toBe('');
  });

  it('mobile: 44 px de alto', () => {
    mobile.value = true;
    renderWithProviders(<QuickFilterChip>Choferes</QuickFilterChip>);
    expect(screen.getByText('Choferes').closest('label').style.height).toBe('44px');
  });
});

describe('ListContainer', () => {
  it.each([
    [false, true],
    [true, false],
  ])('mobile %s → tarjeta %s', (esMobile, conTarjeta) => {
    mobile.value = esMobile;
    renderWithProviders(<ListContainer>filas</ListContainer>);
    expect(screen.getByText('filas').classList.contains('mantine-Card-root')).toBe(conTarjeta);
  });
});

describe('ListFooter', () => {
  it('escritorio: paginado y "Mostrando"', async () => {
    const onPageChange = vi.fn();
    renderWithProviders(<ListFooter total={26} page={3} onPageChange={onPageChange} />);
    expect(screen.getByText('Mostrando 21 - 26 de 26 resultados')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '1' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('escritorio: sin resultados el paginado queda deshabilitado', () => {
    renderWithProviders(<ListFooter total={0} page={1} onPageChange={() => {}} />);
    expect(screen.getByText('0 resultados')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1' })).toBeDisabled();
  });

  it('mobile: contador, paginado y "Actualizar"', async () => {
    mobile.value = true;
    const onRefresh = vi.fn();
    renderWithProviders(
      <ListFooter total={26} page={1} onPageChange={() => {}} onRefresh={onRefresh} />,
    );
    expect(screen.getByText('Mostrando 1–10 de 26')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }));
    expect(onRefresh).toHaveBeenCalled();
  });

  it('mobile con una sola página: sin paginado', () => {
    mobile.value = true;
    renderWithProviders(<ListFooter total={4} page={1} onPageChange={() => {}} />);
    expect(screen.queryByRole('button', { name: '1' })).not.toBeInTheDocument();
    expect(screen.getByText('Mostrando 1–4 de 4')).toBeInTheDocument();
  });

  it.each([false, true])(
    'página fuera de rango: vuelve a la última con contenido (mobile %s)',
    (esMobile) => {
      mobile.value = esMobile;
      const onPageChange = vi.fn();
      renderWithProviders(<ListFooter total={10} page={2} onPageChange={onPageChange} />);
      expect(onPageChange).toHaveBeenCalledWith(1);
    },
  );

  it.each([
    ['cargando', { total: 10, isLoading: true }],
    ['sin total todavía', { total: undefined }],
    ['sin resultados', { total: 0 }],
  ])('%s: no cambia de página', (_, props) => {
    const onPageChange = vi.fn();
    renderWithProviders(<ListFooter {...props} page={2} onPageChange={onPageChange} />);
    expect(onPageChange).not.toHaveBeenCalled();
  });
});

describe('ListCard: selección, título y badges', () => {
  it('tocar el área del checkbox selecciona sin abrir la tarjeta', async () => {
    const onToggle = vi.fn();
    const onClick = vi.fn();
    renderWithProviders(
      <ListCard title="AAA" selected={false} onToggle={onToggle} onClick={onClick} selectLabel="sel" />,
    );
    await userEvent.click(screen.getByLabelText('sel').closest('label'));
    expect(onToggle).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByLabelText('sel'));
    expect(onToggle).toHaveBeenCalledTimes(2);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('`selectDisabled`: checkbox visible, sin marcar y sin efecto', async () => {
    const onToggle = vi.fn();
    const onClick = vi.fn();
    renderWithProviders(
      <ListCard title="AAA" selected selectDisabled onToggle={onToggle} onClick={onClick} selectLabel="sel" />,
    );
    const checkbox = screen.getByLabelText('sel');
    expect(checkbox).toBeDisabled();
    expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox.closest('label'));
    expect(onToggle).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('el título admite un nodo y se pueden mostrar varios badges', () => {
    renderWithProviders(
      <ListCard
        title={<div data-testid="titulo">Ana</div>}
        badge={[{ label: 'Administrador', color: 'red' }, { label: 'Chofer', color: 'blue' }]}
        badgeBelow
      />,
    );
    expect(screen.getByTestId('titulo').parentElement.tagName).toBe('DIV');
    expect(screen.getByText('Administrador')).toBeInTheDocument();
    expect(screen.getByText('Chofer')).toBeInTheDocument();
  });
});

describe('PageBreadcrumbsHeader: tituloMobile', () => {
  const header = (
    <PageBreadcrumbsHeader entidad="Mantenimientos" accion="Detalle de mantenimiento" tituloMobile="Mantenimiento" />
  );

  it('mobile usa el título corto', () => {
    mobile.value = true;
    renderWithProviders(header);
    expect(screen.getByRole('heading', { name: 'Mantenimiento' })).toBeInTheDocument();
    expect(screen.queryByText('Detalle de mantenimiento')).not.toBeInTheDocument();
  });

  it('escritorio mantiene `accion`', () => {
    renderWithProviders(header);
    expect(screen.getByRole('heading', { name: 'Detalle de mantenimiento' })).toBeInTheDocument();
  });
});

describe('PageHeader: bajada en mobile', () => {
  it('hasta dos líneas', () => {
    mobile.value = true;
    renderWithProviders(<PageHeader title="Usuarios" subtitle="Administrá los usuarios" />);
    const bajada = screen.getByText('Administrá los usuarios');
    expect(bajada).toHaveAttribute('data-line-clamp', 'true');
    expect(bajada.getAttribute('style')).toContain('--text-line-clamp: 2');
  });
});

describe('InfoItem', () => {
  it.each([undefined, null, ''])('sin valor (%s) muestra una raya', (value) => {
    renderWithProviders(<InfoItem label="Teléfono" value={value} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('el cero se muestra', () => {
    renderWithProviders(<InfoItem label="Ruedas" value={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});

describe('DetailSummaryCard', () => {
  it('título como h3, badge, línea gris y datos', () => {
    renderWithProviders(
      <DetailSummaryCard
        title="AA111AA"
        badge={{ label: 'Disponible', color: 'green' }}
        subtitle="Mercedes-Benz Actros"
        items={[{ label: 'Año de compra', value: 2020 }, false]}
      />,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'AA111AA' })).toBeInTheDocument();
    expect(screen.getByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('Mercedes-Benz Actros')).toBeInTheDocument();
    expect(screen.getByText('2020')).toBeInTheDocument();
  });

  it('con avatar muestra las iniciales y los roles', () => {
    renderWithProviders(
      <DetailSummaryCard
        title="Sofia"
        avatar={{ initials: 'SS' }}
        badge={[{ label: 'Superusuario', color: 'grape' }]}
        subtitle="@super"
      />,
    );
    expect(screen.getByText('SS')).toBeInTheDocument();
    expect(screen.getByText('Superusuario')).toBeInTheDocument();
    expect(screen.getByText('@super')).toBeInTheDocument();
  });

  it('mobile: el dato `wide` ocupa la fila entera', () => {
    mobile.value = true;
    renderWithProviders(
      <DetailSummaryCard title="x" items={[{ label: 'Email', value: 'a@b.com', wide: true }]} />,
    );
    const celda = screen.getByText('a@b.com').parentElement.parentElement;
    expect(celda.style.gridColumn).toBe('1 / -1');
  });
});

describe('DetailSections', () => {
  const sections = [
    { value: 'a', title: 'Vehículo', subtitle: 'Unidad', items: [{ label: 'Patente', value: 'AA111AA' }] },
    false,
    { value: 'b', title: 'Descripción', children: <p>texto libre</p> },
  ];

  it('escritorio: una tarjeta por sección, todas visibles', () => {
    renderWithProviders(<DetailSections sections={sections} />);
    expect(screen.getByText('Unidad')).toBeInTheDocument();
    expect(screen.getByText('AA111AA')).toBeInTheDocument();
    expect(screen.getByText('texto libre')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('escritorio: `titleOrder` define el nivel del heading (default 4)', () => {
    const { unmount } = renderWithProviders(<DetailSections sections={sections} />);
    expect(screen.getByRole('heading', { level: 4, name: 'Vehículo' })).toBeInTheDocument();
    unmount();
    renderWithProviders(<DetailSections sections={sections} titleOrder={3} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Vehículo' })).toBeInTheDocument();
  });

  it('mobile: un acordeón con la primera sección abierta', async () => {
    mobile.value = true;
    renderWithProviders(<DetailSections sections={sections} />);
    const primera = screen.getByRole('button', { name: 'Vehículo' });
    const segunda = screen.getByRole('button', { name: 'Descripción' });
    expect(primera).toHaveAttribute('aria-expanded', 'true');
    expect(segunda).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(segunda);
    expect(segunda).toHaveAttribute('aria-expanded', 'true');
  });

  it('mobile: `defaultValue` elige las secciones abiertas', () => {
    mobile.value = true;
    renderWithProviders(<DetailSections sections={sections} defaultValue={['b']} />);
    expect(screen.getByRole('button', { name: 'Vehículo' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Descripción' })).toHaveAttribute('aria-expanded', 'true');
  });
});
