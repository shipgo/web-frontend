import { describe, expect, it } from 'vitest';

import { ENVIOS_CSV_COLUMNS } from './listaEnvios.csv';

const col = (header) => ENVIOS_CSV_COLUMNS.find((c) => c.header === header);

const ENVIO_DOMICILIO = {
  codigoSeguimiento: 'SHG-DEV-0001',
  nombre: 'Juan',
  apellido: 'García',
  emailRemitente: 'remitente@test.com',
  emailReceptor: 'receptor@test.com',
  prefijo: '351',
  telefono: '1234567',
  estado: 'en_sucursal',
  tipoEntrega: 'domicilio',
  historialEstado: [{ estado: 'creado', fechaHoraInicio: '2026-01-01T09:00:00' }],
  destino: {
    nombreCalle: 'Av. Colón',
    numeroCalle: '1234',
    localidad: { nombre: 'Córdoba', provincia: { nombre: 'Córdoba' } },
  },
};

const ENVIO_SUCURSAL = {
  ...ENVIO_DOMICILIO,
  codigoSeguimiento: 'SHG-DEV-0002',
  tipoEntrega: 'sucursal',
  destino: undefined,
  sucursalEntrega: {
    id: 9,
    nombre: 'Centro',
    puntoEntrega: { localidad: { nombre: 'Rosario', provincia: { nombre: 'Santa Fe' } } },
  },
};

describe('ENVIOS_CSV_COLUMNS (FE-08, FE-09)', () => {
  it('FE-08: la columna de personas es "Destinatario" y sale de nombre/apellido', () => {
    expect(ENVIOS_CSV_COLUMNS.some((c) => c.header === 'Remitente')).toBe(false);
    expect(col('Destinatario').value(ENVIO_DOMICILIO)).toBe('Juan García');
  });

  it('FE-08: suma el email del destinatario junto al del remitente', () => {
    expect(col('Email destinatario').value(ENVIO_DOMICILIO)).toBe('receptor@test.com');
    expect(col('Email remitente').value(ENVIO_DOMICILIO)).toBe('remitente@test.com');
  });

  it('un envío a domicilio sale igual que antes en dirección, localidad y provincia', () => {
    expect(col('Dirección de destino').value(ENVIO_DOMICILIO)).toBe('Av. Colón 1234');
    expect(col('Localidad').value(ENVIO_DOMICILIO)).toBe('Córdoba');
    expect(col('Provincia').value(ENVIO_DOMICILIO)).toBe('Córdoba');
  });

  it('FE-09: un retiro en sucursal muestra "Retiro en sucursal · <nombre>" como destino', () => {
    expect(col('Dirección de destino').value(ENVIO_SUCURSAL)).toBe('Retiro en sucursal · Centro');
  });

  it('FE-09: un retiro en sucursal toma localidad y provincia de la sucursal de entrega', () => {
    expect(col('Localidad').value(ENVIO_SUCURSAL)).toBe('Rosario');
    expect(col('Provincia').value(ENVIO_SUCURSAL)).toBe('Santa Fe');
  });

  it('un retiro en sucursal con un destino heredado usa la localidad de la sucursal, no la del destino', () => {
    const envio = {
      ...ENVIO_SUCURSAL,
      destino: {
        nombreCalle: 'Av. Colón',
        numeroCalle: '1234',
        localidad: { nombre: 'Córdoba', provincia: { nombre: 'Córdoba' } },
      },
    };
    expect(col('Localidad').value(envio)).toBe('Rosario');
    expect(col('Provincia').value(envio)).toBe('Santa Fe');
    expect(col('Dirección de destino').value(envio)).toBe('Retiro en sucursal · Centro');
  });
});
