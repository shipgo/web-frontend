import { Accordion, MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { THEME } from './theme';

const renderAccordion = (variant) =>
  render(
    <MantineProvider theme={THEME}>
      <Accordion variant={variant}>
        <Accordion.Item value="a">
          <Accordion.Control>A</Accordion.Control>
        </Accordion.Item>
      </Accordion>
    </MantineProvider>,
  );

describe('THEME: Accordion', () => {
  it('`separated` marca los ítems para darles fondo y borde', () => {
    const { container } = renderAccordion('separated');
    expect(container.querySelector('.shg-accordion-item')).toBeInTheDocument();
  });

  it('las otras variantes no cambian', () => {
    const { container } = renderAccordion('default');
    expect(container.querySelector('.shg-accordion-item')).not.toBeInTheDocument();
  });
});
