import { Link } from "react-router-dom";
import PropTypes from "prop-types";

export const PageLoader = ({ text = "Loading…" }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3" role="status">
    <span className="loading loading-spinner loading-lg text-primary" />
    <span className="muted">{text}</span>
  </div>
);
PageLoader.propTypes = { text: PropTypes.string };

export const ErrorNote = ({ text, onRetry }) => (
  <div className="panel flex flex-col items-center gap-4 p-8 text-center" role="alert">
    <p>{text}</p>
    {onRetry && (
      <button className="btn btn-primary btn-sm" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);
ErrorNote.propTypes = { text: PropTypes.string.isRequired, onRetry: PropTypes.func };

export const Empty = ({ title, text, to, action }) => (
  <div className="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
    <h2 className="text-xl">{title}</h2>
    {text && <p className="muted max-w-md">{text}</p>}
    {to && (
      <Link to={to} className="btn btn-primary mt-2">
        {action}
      </Link>
    )}
  </div>
);
Empty.propTypes = {
  title: PropTypes.string.isRequired,
  text: PropTypes.string,
  to: PropTypes.string,
  action: PropTypes.string,
};
