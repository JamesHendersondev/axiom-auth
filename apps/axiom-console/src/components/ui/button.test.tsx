import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';

describe('Button Component', () => {
  it('should render correctly', () => {
    render(<Button>Axiom Test</Button>);
    expect(screen.getByText('Axiom Test')).toBeInTheDocument();
  });

  it('should have the Axiom primary glow', () => {
    render(<Button variant="default">Glow</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-primary');
    expect(button).toHaveClass('hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.6)]');
  });
});
