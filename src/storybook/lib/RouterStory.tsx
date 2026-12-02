import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ReactRouterAdapterProvider } from '../../adapters/react-router';

/** Stories with links: a memory router plugged into the lib through the react-router adapter. */
export function RouterStory({ initialEntries = ['/'], children }: { initialEntries?: string[]; children: ReactNode }) {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <ReactRouterAdapterProvider>{children}</ReactRouterAdapterProvider>
    </MemoryRouter>
  );
}
