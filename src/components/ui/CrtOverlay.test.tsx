import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CrtOverlay } from './CrtOverlay';

describe('CrtOverlay', () => {
  it('renders a single decorative layer', () => {
    const { container } = render(<CrtOverlay />);
    const overlay = container.firstElementChild as HTMLElement;
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
    expect(container.children).toHaveLength(1);
  });
});
