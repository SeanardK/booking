import { render, screen } from '@testing-library/react';
import { Providers } from '@/shared/theme/Providers';
import HomePage from './page';

describe('HomePage', () => {
  it('renders the product name as the page heading', () => {
    render(
      <Providers>
        <HomePage />
      </Providers>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Slotwise' })).toBeInTheDocument();
  });
});
