import { useState } from 'react';
import { toast } from 'react-toastify';
import useAuthStore from '../stores/useAuthStore';

const TriggerReminder = () => {
  const [loading, setLoading] = useState(false);
  const { token, user } = useAuthStore();

  // Check if user has permission (staff or admin)
  const hasPermission = user?.role === 'staff' || user?.role === 'admin';

  const handleClick = async () => {
    if (!hasPermission) {
      toast.error('You need staff permissions to send due reminders');
      return;
    }

    const confirmed = window.confirm(
      'Send due date reminders?\n\n' +
      'This will email users with books due in 2 days.'
    );
    
    if (!confirmed) return;

    setLoading(true);
    const toastId = toast.loading('Sending due reminders...');

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/transactions/trigger-due-reminders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error('Failed to send reminders');
      }

      if (!result.success) {
        throw new Error('Failed to send reminders');
      }

      const data = result.data;
      const sent = data?.sent_successfully || 0;
      const total = data?.total_found || 0;

      toast.update(toastId, {
        render: `Sent ${sent} reminder${sent !== 1 ? 's' : ''} to ${total} user${total !== 1 ? 's' : ''}`,
        type: 'success',
        isLoading: false,
        autoClose: 5000,
      });

    } catch (error) {
      console.error('Trigger error:', error);
      
      toast.update(toastId, {
        render: `Error: ${error.message}`,
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  if (!hasPermission) {
    return null; // Don't show button to non-staff
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
              className="rounded-sm cursor-pointer w-full md:w-auto bg-gray-800 text-white py-3 px-6 hover:shadow-sm transition-all duration-300 ease-in-out"
      title="Send email reminders for books due in 2 days"
    >
      {loading ? (
        <>
          Sending...
        </>
      ) : (
        <>
          Send Due Reminders
        </>
      )}
    </button>
  );
};

export default TriggerReminder;