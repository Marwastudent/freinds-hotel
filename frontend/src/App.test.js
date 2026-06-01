import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the hotel home page', () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: /freinds hotel/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /connexion/i })).toBeInTheDocument();
  expect(screen.getAllByText(/chambres/i).length).toBeGreaterThan(0);
});
