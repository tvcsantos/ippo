import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { WelcomeScreen } from './WelcomeScreen';

it('introduces Ippo', () => {
  render(<WelcomeScreen />);

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ippo');
  expect(screen.getByText('Small steps. Big skills.')).toBeInTheDocument();
});
