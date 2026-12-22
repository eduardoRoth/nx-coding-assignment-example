import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Ticket, User } from '@acme/shared-models';

import styles from './app.module.css';
import Tickets from './tickets/tickets';
import { TicketForm, TicketFormValues } from '@acme/form';

interface TicketDetailsWrapperProps {
  tickets: Ticket[];
  users: User[];
  isInitialLoading: boolean;
  loadError: string | null;
  onUpdate: (values: TicketFormValues) => void;
}

const TicketDetailsWrapper = ({
  tickets,
  users,
  isInitialLoading,
  loadError,
  onUpdate,
}: TicketDetailsWrapperProps) => {
  const { id } = useParams();
  const ticket = tickets.find((t: Ticket) => t.id === Number(id));
  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isInitialLoading && !ticket) {
    return <p role="status">Loading ticket...</p>;
  }

  if (loadError && !ticket) {
    return (
      <p role="alert" className="text-red-700">
        {loadError}
      </p>
    );
  }

  if (!ticket) {
    return <h2>Ticket not found</h2>;
  }

  const handleToggleComplete = async () => {
    setIsLoading(true);
    setActionError(null);
    try {
      const newCompletedState = !ticket.completed;
      const url = `/api/tickets/${ticket.id}/complete`;
      const method = newCompletedState ? 'PUT' : 'DELETE';

      const response = await fetch(url, { method });
      if (response.ok) {
        onUpdate({ ...ticket, completed: newCompletedState });
      } else {
        setActionError('Failed to update ticket completion status.');
      }
    } catch {
      setActionError('Failed to update ticket completion status.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssigneeChange = async (userId: number | null) => {
    setIsLoading(true);
    setActionError(null);
    try {
      const url =
        userId === null
          ? `/api/tickets/${ticket.id}/unassign`
          : `/api/tickets/${ticket.id}/assign/${userId}`;

      const response = await fetch(url, { method: 'PUT' });

      if (response.ok) {
        onUpdate({ ...ticket, assigneeId: userId });
      } else {
        setActionError('Failed to update ticket assignee.');
      }
    } catch {
      setActionError('Failed to update ticket assignee.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TicketForm
      initialValues={ticket}
      users={users}
      onToggleComplete={handleToggleComplete}
      onAssigneeChange={handleAssigneeChange}
      isLoading={isLoading}
      error={actionError}
    />
  );
};

const App = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setIsInitialLoading(true);
      setLoadError(null);

      try {
        const [ticketsResponse, usersResponse] = await Promise.all([
          fetch('/api/tickets', { signal: controller.signal }),
          fetch('/api/users', { signal: controller.signal }),
        ]);

        if (!ticketsResponse.ok || !usersResponse.ok) {
          throw new Error('Failed to load tickets and users.');
        }

        const [ticketsData, usersData] = await Promise.all([
          ticketsResponse.json() as Promise<Ticket[]>,
          usersResponse.json() as Promise<User[]>,
        ]);

        if (!controller.signal.aborted) {
          setTickets(ticketsData);
          setUsers(usersData);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (!controller.signal.aborted) {
          setLoadError('Failed to load tickets and users.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false);
        }
      }
    }

    loadData();

    return () => {
      controller.abort();
    };
  }, []);

  const onTicketUpdate = (updatedTicketData: TicketFormValues) => {
    setTickets((currentTickets) =>
      currentTickets.map((t) => {
        if (t.id === updatedTicketData.id) {
          return { ...t, ...updatedTicketData };
        }
        return t;
      })
    );
  };

  const onSubmit = async (ticketData: TicketFormValues) => {
    setCreateError(null);
    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: ticketData.description.trim() }),
      });

      if (!response.ok) {
        setCreateError('Failed to create ticket.');
        return;
      }

      const newTicket = (await response.json()) as Ticket;
      setTickets((currentTickets) => [...currentTickets, newTicket]);
      navigate('/');
    } catch {
      setCreateError('Failed to create ticket.');
    }
  };

  return (
    <div className={styles['app']}>
      <h1 className="font-bold text-3xl">Ticketing App</h1>
      <Routes>
        <Route
          path="/"
          element={
            <Tickets
              tickets={tickets}
              users={users}
              isLoading={isInitialLoading}
              error={loadError}
            />
          }
        />
        <Route
          path="/new"
          element={
            <TicketForm
              initialValues={{
                description: '',
                assigneeId: null,
                completed: false,
              }}
              users={users}
              onSubmit={onSubmit}
              error={createError}
            />
          }
        />
        <Route
          path="/:id"
          element={
            <TicketDetailsWrapper
              tickets={tickets}
              users={users}
              isInitialLoading={isInitialLoading}
              loadError={loadError}
              onUpdate={onTicketUpdate}
            />
          }
        />
      </Routes>
    </div>
  );
};

export default App;
