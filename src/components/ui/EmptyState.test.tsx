import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { LocalizedText } from '@/types/content';
import { EmptyState } from './EmptyState';

const MESSAGE: LocalizedText = {
  es: 'Sin señal.',
  en: 'No signal.',
};

describe('EmptyState', () => {
  it('renders the Spanish message with the SYSTEM prefix', () => {
    render(<EmptyState message={MESSAGE} language="es" />);
    expect(screen.getByText('Sin señal.')).toBeInTheDocument();
    expect(screen.getByText('SYSTEM >')).toBeInTheDocument();
  });

  it('renders the English message', () => {
    render(<EmptyState message={MESSAGE} language="en" />);
    expect(screen.getByText('No signal.')).toBeInTheDocument();
  });

  it('defaults to Spanish', () => {
    render(<EmptyState message={MESSAGE} />);
    expect(screen.getByText('Sin señal.')).toBeInTheDocument();
  });
});
