import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { HqStatusViewModel } from '@/types/ui';
import { StatusIndicators } from './StatusIndicators';

const STATUS: HqStatusViewModel = {
  connection: {
    id: 'connection',
    label: { es: 'Conexión', en: 'Connection' },
    value: { es: 'Estable', en: 'Stable' },
    tone: 'nominal',
    shape: 'dot',
  },
  surveillance: {
    id: 'surveillance',
    label: { es: 'Vigilancia', en: 'Surveillance' },
    value: { es: 'Activa', en: 'Active' },
    tone: 'warning',
    shape: 'triangle',
  },
  threat: {
    id: 'threat',
    label: { es: 'Amenaza', en: 'Threat' },
    value: { es: 'Baja', en: 'Low' },
    tone: 'neutral',
    shape: 'diamond',
  },
};

describe('StatusIndicators', () => {
  it('renders the three indicators with localized label and value', () => {
    render(<StatusIndicators status={STATUS} language="es" />);
    expect(screen.getByText('Conexión')).toBeInTheDocument();
    expect(screen.getByText('Estable')).toBeInTheDocument();
    expect(screen.getByText('Vigilancia')).toBeInTheDocument();
    expect(screen.getByText('Activa')).toBeInTheDocument();
    expect(screen.getByText('Amenaza')).toBeInTheDocument();
    expect(screen.getByText('Baja')).toBeInTheDocument();
  });

  it('exposes a localized list label', () => {
    render(<StatusIndicators status={STATUS} language="en" />);
    expect(
      screen.getByRole('list', { name: 'Status indicators' }),
    ).toBeInTheDocument();
  });

  it('renders shape icons as decorative graphics', () => {
    render(<StatusIndicators status={STATUS} language="es" />);
    const list = screen.getByRole('list');
    const icons = list.querySelectorAll('svg');
    expect(icons).toHaveLength(3);
    for (const icon of icons) {
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    }
  });
});
