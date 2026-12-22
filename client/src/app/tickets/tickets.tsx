import { useMemo, useState } from 'react';
import { Ticket, User } from '@acme/shared-models';
import { Link } from 'react-router-dom';
import styles from './tickets.module.css';

export type TicketStatusFilter = 'all' | 'incomplete' | 'completed';

export interface TicketsProps {
  tickets: Ticket[];
  users: User[];
  isLoading?: boolean;
  error?: string | null;
}

export function Tickets(props: TicketsProps) {
  const { tickets, users, isLoading = false, error = null } = props;
  const [statusFilter, setStatusFilter] = useState<TicketStatusFilter>('all');

  const userNameById = useMemo(
    () => new Map(users.map((user) => [user.id, user.name])),
    [users]
  );

  const filteredTickets = useMemo(() => {
    if (statusFilter === 'completed') {
      return tickets.filter((ticket) => ticket.completed);
    }
    if (statusFilter === 'incomplete') {
      return tickets.filter((ticket) => !ticket.completed);
    }
    return tickets;
  }, [tickets, statusFilter]);

  return (
    <div className={styles['tickets']}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-xl font-semibold">Tickets</h2>
        <div className="flex items-center gap-2">
          <label htmlFor="status-filter" className="text-sm font-medium">
            Filter by status
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as TicketStatusFilter)
            }
            className="p-1 border rounded text-sm"
          >
            <option value="all">All</option>
            <option value="incomplete">Incomplete</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="p-2 mb-4 text-sm text-red-700 bg-red-100 border border-red-300 rounded"
        >
          {error}
        </p>
      )}

      {isLoading ? (
        <span role="status">Loading tickets...</span>
      ) : filteredTickets.length > 0 ? (
        <ul className="space-y-2">
          {filteredTickets.map((t) => {
            const assigneeName =
              t.assigneeId !== null
                ? userNameById.get(t.assigneeId) ?? 'Unassigned'
                : 'Unassigned';

            return (
              <li
                key={t.id}
                className="flex items-center justify-between gap-4 p-2 border rounded"
              >
                <Link to={`/${t.id}`} className="hover:underline">
                  Ticket: {t.id}, {t.description}
                </Link>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">{assigneeName}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-medium ${
                      t.completed
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {t.completed ? 'Completed' : 'Incomplete'}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-gray-600">No tickets found.</p>
      )}

      <div className="flex justify-end mt-4">
        <Link
          to="/new"
          className="bg-blue-500 text-white font-bold py-2 px-4 rounded"
        >
          New Ticket
        </Link>
      </div>
    </div>
  );
}

export default Tickets;
