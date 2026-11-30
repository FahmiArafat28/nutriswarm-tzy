import { Link } from 'react-router-dom';
export default function EmptyState({ message, actionTo, actionLabel }) {
  return (
    <div className="empty">
      <p>{message}</p>
      {actionTo && <Link className="btn" to={actionTo}>{actionLabel}</Link>}
    </div>
  );
}
