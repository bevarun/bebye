const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-600',
};

/**
 * StatusBadge — displays a colored pill badge for a given status string.
 */
export default function StatusBadge({ status }) {
  const styleClass = STATUS_STYLES[status?.toLowerCase()] ?? 'bg-gray-100 text-gray-600';
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : 'Unknown';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styleClass}`}
    >
      {label}
    </span>
  );
}
