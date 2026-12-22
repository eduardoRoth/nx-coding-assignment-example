import { User } from '@acme/shared-models';
import { Link } from 'react-router-dom';
import { Form, Formik, FormikErrors, FormikHelpers } from 'formik';

export interface TicketFormValues {
  id?: number;
  description: string;
  assigneeId: number | null;
  completed: boolean;
}

export interface TicketFormProps {
  initialValues: TicketFormValues;
  users: User[];
  onSubmit?: (
    values: TicketFormValues,
    formikHelpers: FormikHelpers<TicketFormValues>
  ) => void | Promise<unknown>;
  onToggleComplete?: () => void;
  onAssigneeChange?: (userId: number | null) => void;
  isLoading?: boolean;
  error?: string | null;
}

export function TicketForm(props: TicketFormProps) {
  const {
    initialValues,
    users,
    onSubmit,
    onToggleComplete,
    onAssigneeChange,
    isLoading,
    error,
  } = props;

  const isExistingTicket = initialValues.id !== undefined;

  const validate = (values: TicketFormValues) => {
    const errors: FormikErrors<TicketFormValues> = {};
    if (!isExistingTicket && !values.description.trim()) {
      errors.description = 'Description is required';
    }
    return errors;
  };

  return (
    <Formik
      initialValues={initialValues}
      validate={validate}
      onSubmit={onSubmit ?? (() => undefined)}
      enableReinitialize
    >
      {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => {
        const disabled = isLoading || isSubmitting;

        return (
          <Form className="flex flex-col gap-4">
            {error && (
              <p
                role="alert"
                className="p-2 text-sm text-red-700 bg-red-100 border border-red-300 rounded"
              >
                {error}
              </p>
            )}
            <div className="flex flex-col">
              <label htmlFor="description" className="font-bold mb-2">
                Description
              </label>
              {isExistingTicket ? (
                <p className="p-2 font-mono bg-gray-100 rounded">
                  {values.description}
                </p>
              ) : (
                <>
                  <textarea
                    id="description"
                    name="description"
                    value={values.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="p-2 border rounded"
                    disabled={disabled}
                  />
                  {touched.description && errors.description && (
                    <p role="alert" className="mt-1 text-sm text-red-600">
                      {errors.description}
                    </p>
                  )}
                </>
              )}
            </div>
            {isExistingTicket && (
              <div className="flex flex-col">
                <label htmlFor="assigneeId" className="font-bold mb-2">
                  Assignee
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="assigneeId"
                    name="assigneeId"
                    value={values.assigneeId ?? ''}
                    onChange={(e) =>
                      onAssigneeChange &&
                      onAssigneeChange(
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="p-2 border rounded flex-grow"
                    disabled={disabled}
                  >
                    <option value="" disabled>
                      Select assignee
                    </option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                  {values.assigneeId !== null && (
                    <button
                      type="button"
                      onClick={() => onAssigneeChange && onAssigneeChange(null)}
                      className="bg-gray-300 text-black font-bold py-2 px-4 rounded"
                      disabled={disabled}
                    >
                      Unassign
                    </button>
                  )}
                </div>
              </div>
            )}
            {isExistingTicket && (
              <button
                type="button"
                onClick={onToggleComplete}
                className={`font-bold py-2 px-4 rounded w-full ${
                  values.completed
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-300 text-black'
                }`}
                disabled={disabled}
              >
                {values.completed ? 'Completed' : 'Incomplete'}
              </button>
            )}
            {!isExistingTicket && (
              <button
                type="submit"
                className="bg-blue-500 text-white font-bold py-2 px-4 rounded"
                disabled={disabled}
              >
                {isSubmitting ? 'Creating...' : 'Create Ticket'}
              </button>
            )}
            <Link className="hover:underline" to="/">
              Back
            </Link>
          </Form>
        );
      }}
    </Formik>
  );
}

export default TicketForm;
