import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Ticket, User } from '@acme/shared-models';

import App from './app';

const initialTickets: Ticket[] = [
  {
    id: 1,
    description: 'Install a monitor arm',
    assigneeId: 1,
    completed: false,
  },
  {
    id: 2,
    description: 'Move the desk',
    assigneeId: null,
    completed: true,
  },
];

const initialUsers: User[] = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

function jsonResponse(data: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading state and then renders fetched tickets and assignees', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url === '/api/tickets') {
        return Promise.resolve(jsonResponse(initialTickets));
      }
      if (url === '/api/users') {
        return Promise.resolve(jsonResponse(initialUsers));
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Loading tickets...'
    );

    expect(await screen.findByText(/Install a monitor arm/)).toBeTruthy();
    expect(screen.getByText(/Move the desk/)).toBeTruthy();
    expect(screen.getByText('Alice')).toBeTruthy();
  });

  it('displays an error alert when initial data fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({}, false, 500)
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Failed to load tickets and users.'
    );
  });

  it('handles deep-linking to an existing ticket without flashing not found', async () => {
    let resolveTickets: ((value: Response) => void) | undefined;
    const ticketsPromise = new Promise<Response>((resolve) => {
      resolveTickets = resolve;
    });

    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url === '/api/tickets') {
        return ticketsPromise;
      }
      if (url === '/api/users') {
        return Promise.resolve(jsonResponse(initialUsers));
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    render(
      <MemoryRouter initialEntries={['/1']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('status').textContent).toContain(
      'Loading ticket...'
    );
    expect(screen.queryByText(/ticket not found/i)).toBeNull();

    resolveTickets?.(jsonResponse(initialTickets));

    expect(await screen.findByText('Install a monitor arm')).toBeTruthy();
  });

  it('shows ticket not found for unknown ticket ids after load completes', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url === '/api/tickets') {
        return Promise.resolve(jsonResponse(initialTickets));
      }
      if (url === '/api/users') {
        return Promise.resolve(jsonResponse(initialUsers));
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    render(
      <MemoryRouter initialEntries={['/999']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText(/ticket not found/i)).toBeTruthy();
  });

  it('creates a ticket via /new and navigates back to the list', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((input, init) => {
        const url = String(input);
        if (url === '/api/tickets' && init?.method === 'POST') {
          return Promise.resolve(
            jsonResponse(
              {
                id: 3,
                description: 'Add status filter',
                assigneeId: null,
                completed: false,
              },
              true,
              201
            )
          );
        }
        if (url === '/api/tickets') {
          return Promise.resolve(jsonResponse(initialTickets));
        }
        if (url === '/api/users') {
          return Promise.resolve(jsonResponse(initialUsers));
        }
        return Promise.reject(new Error(`Unexpected URL: ${url}`));
      });

    render(
      <MemoryRouter initialEntries={['/new']}>
        <App />
      </MemoryRouter>
    );

    await userEvent.type(
      screen.getByLabelText(/description/i),
      '  Add status filter  '
    );
    await userEvent.click(
      screen.getByRole('button', { name: /create ticket/i })
    );

    expect(await screen.findByText(/Add status filter/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/tickets',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ description: 'Add status filter' }),
      })
    );
  });

  it('assigns, unassigns, toggles completion, and surfaces mutation errors', async () => {
    let failComplete = false;
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((input, init) => {
        const url = String(input);
        if (url === '/api/tickets') {
          return Promise.resolve(jsonResponse(initialTickets));
        }
        if (url === '/api/users') {
          return Promise.resolve(jsonResponse(initialUsers));
        }
        if (url === '/api/tickets/1/assign/2' && init?.method === 'PUT') {
          return Promise.resolve(jsonResponse(null, true, 204));
        }
        if (url === '/api/tickets/1/unassign' && init?.method === 'PUT') {
          return Promise.resolve(jsonResponse(null, true, 204));
        }
        if (url === '/api/tickets/1/complete') {
          return Promise.resolve(
            jsonResponse(null, !failComplete, failComplete ? 500 : 204)
          );
        }
        return Promise.reject(new Error(`Unexpected URL: ${url}`));
      });

    render(
      <MemoryRouter initialEntries={['/1']}>
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Install a monitor arm');

    await userEvent.selectOptions(screen.getByLabelText(/assignee/i), '2');
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/tickets/1/assign/2', {
        method: 'PUT',
      });
    });

    await userEvent.click(screen.getByRole('button', { name: /unassign/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/tickets/1/unassign', {
        method: 'PUT',
      });
    });

    await userEvent.click(screen.getByRole('button', { name: /incomplete/i }));
    expect(
      await screen.findByRole('button', { name: /completed/i })
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/tickets/1/complete', {
      method: 'PUT',
    });

    failComplete = true;
    await userEvent.click(screen.getByRole('button', { name: /completed/i }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Failed to update ticket completion status.'
    );
    expect(screen.getByRole('button', { name: /completed/i })).toBeTruthy();
  });
});
