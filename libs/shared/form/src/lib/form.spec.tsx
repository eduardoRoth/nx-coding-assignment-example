import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import TicketForm, { TicketFormValues } from './form';

const users = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
];

describe('TicketForm', () => {
  const renderWithRouter = (ui: React.ReactElement) => {
    return render(ui, { wrapper: BrowserRouter });
  };

  it('creates a new ticket', async () => {
    const onSubmit = vi.fn();
    const initialValues: TicketFormValues = {
      description: '',
      assigneeId: null,
      completed: false,
    };

    renderWithRouter(
      <TicketForm
        initialValues={initialValues}
        users={users}
        onSubmit={onSubmit}
      />
    );

    await userEvent.type(
      screen.getByLabelText(/description/i),
      'New ticket description'
    );
    await userEvent.click(
      screen.getByRole('button', { name: /create ticket/i })
    );

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        description: 'New ticket description',
      }),
      expect.anything()
    );
  });

  describe('assignments', () => {
    it('updates the assignee', async () => {
      const onAssigneeChange = vi.fn();
      const initialValues: TicketFormValues = {
        id: 1,
        description: 'Test Ticket',
        assigneeId: null,
        completed: false,
      };

      renderWithRouter(
        <TicketForm
          initialValues={initialValues}
          users={users}
          onSubmit={vi.fn()}
          onAssigneeChange={onAssigneeChange}
        />
      );

      await userEvent.selectOptions(screen.getByLabelText(/assignee/i), '1');
      expect(onAssigneeChange).toHaveBeenCalledWith(1);
    });

    it('unassigns the assignee', async () => {
      const onAssigneeChange = vi.fn();
      const initialValues: TicketFormValues = {
        id: 1,
        description: 'Test Ticket',
        assigneeId: 1,
        completed: false,
      };

      renderWithRouter(
        <TicketForm
          initialValues={initialValues}
          users={users}
          onSubmit={vi.fn()}
          onAssigneeChange={onAssigneeChange}
        />
      );

      await userEvent.click(screen.getByRole('button', { name: /unassign/i }));
      expect(onAssigneeChange).toHaveBeenCalledWith(null);
    });
  });

  it('updates the completion status', async () => {
    const onToggleComplete = vi.fn();
    const initialValues: TicketFormValues = {
      id: 1,
      description: 'Test Ticket',
      assigneeId: 1,
      completed: false,
    };

    renderWithRouter(
      <TicketForm
        initialValues={initialValues}
        users={users}
        onSubmit={vi.fn()}
        onToggleComplete={onToggleComplete}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /incomplete/i }));
    expect(onToggleComplete).toHaveBeenCalled();
  });

  it('prevents creating a ticket with an empty or whitespace description', async () => {
    const onSubmit = vi.fn();
    const initialValues: TicketFormValues = {
      description: '',
      assigneeId: null,
      completed: false,
    };

    renderWithRouter(
      <TicketForm
        initialValues={initialValues}
        users={users}
        onSubmit={onSubmit}
      />
    );

    await userEvent.type(screen.getByLabelText(/description/i), '   ');
    await userEvent.click(
      screen.getByRole('button', { name: /create ticket/i })
    );

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText(/description is required/i)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('disables controls when loading and renders error messages', () => {
    const initialValues: TicketFormValues = {
      id: 1,
      description: 'Test Ticket',
      assigneeId: 1,
      completed: false,
    };

    renderWithRouter(
      <TicketForm
        initialValues={initialValues}
        users={users}
        isLoading
        error="Failed to save changes."
      />
    );

    expect(screen.getByRole('alert').textContent).toContain(
      'Failed to save changes.'
    );
    expect(
      (screen.getByLabelText(/assignee/i) as HTMLSelectElement).disabled
    ).toBe(true);
    expect(
      (screen.getByRole('button', { name: /unassign/i }) as HTMLButtonElement)
        .disabled
    ).toBe(true);
    expect(
      (screen.getByRole('button', { name: /incomplete/i }) as HTMLButtonElement)
        .disabled
    ).toBe(true);
  });
});
