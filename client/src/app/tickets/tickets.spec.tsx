import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Ticket, User } from '@acme/shared-models';

import Tickets from './tickets';

const sampleUsers: User[] = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

const sampleTickets: Ticket[] = [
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

describe('Tickets', () => {
  const renderTickets = (
    props: Partial<React.ComponentProps<typeof Tickets>> = {}
  ) =>
    render(
      <MemoryRouter>
        <Tickets tickets={sampleTickets} users={sampleUsers} {...props} />
      </MemoryRouter>
    );

  it('should render successfully with ticket details, assignees, and statuses', () => {
    const { baseElement } = renderTickets();

    expect(baseElement).toBeTruthy();
    expect(screen.getByText(/Install a monitor arm/)).toBeTruthy();
    expect(screen.getByText(/Move the desk/)).toBeTruthy();
    expect(screen.getByText('Alice')).toBeTruthy();
    expect(screen.getByText('Unassigned')).toBeTruthy();
  });

  it('filters tickets by completion status', async () => {
    renderTickets();

    const filter = screen.getByLabelText(/filter by status/i);

    await userEvent.selectOptions(filter, 'completed');
    expect(screen.queryByText(/Install a monitor arm/)).toBeNull();
    expect(screen.getByText(/Move the desk/)).toBeTruthy();

    await userEvent.selectOptions(filter, 'incomplete');
    expect(screen.getByText(/Install a monitor arm/)).toBeTruthy();
    expect(screen.queryByText(/Move the desk/)).toBeNull();

    await userEvent.selectOptions(filter, 'all');
    expect(screen.getByText(/Install a monitor arm/)).toBeTruthy();
    expect(screen.getByText(/Move the desk/)).toBeTruthy();
  });

  it('renders loading, error, and empty states', () => {
    const { rerender } = renderTickets({ tickets: [], isLoading: true });
    expect(screen.getByRole('status').textContent).toContain(
      'Loading tickets...'
    );

    rerender(
      <MemoryRouter>
        <Tickets
          tickets={[]}
          users={sampleUsers}
          isLoading={false}
          error="Unable to reach server"
        />
      </MemoryRouter>
    );
    expect(screen.getByRole('alert').textContent).toContain(
      'Unable to reach server'
    );
    expect(screen.getByText(/no tickets found/i)).toBeTruthy();
  });
});
