import { describe, expect, it } from 'vitest';

import themeSource from './theme.js?raw';
import { THEME } from './theme';

// El tema va en el chunk de entrada: lo que importe lo paga toda la app.
describe('THEME — peso de la primera carga', () => {
  it('no importa gráficos ni selectores de fecha', () => {
    expect(themeSource).not.toMatch(/from ['"](@mantine\/(charts|dates)|recharts)/);
  });

  it('conserva los defaults de esos componentes', () => {
    expect(THEME.components.BarChart.defaultProps.barProps).toEqual({ radius: 10 });
    expect(THEME.components.DateTimePicker.defaultProps.valueFormat).toBe('DD/MM/YYYY');
    expect(THEME.components.DatePickerInput.defaultProps.valueFormat).toBe('DD/MM/YYYY');
  });
});
