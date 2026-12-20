import { useEffect } from "react";
import { Link, useRouteError } from "react-router-dom";
import PropTypes from "prop-types";

const RouteError = ({ inside = false }) => {
  const error = useRouteError();
  useEffect(() => console.error(error), [error]);
  return (
    <div className={`page flex flex-col items-center justify-center gap-4 text-center ${inside ? "min-h-[50vh]" : "min-h-screen"}`}>
      <h1 className="page-title">This page did not load</h1>
      <p className="muted">Try again, or go back to the store. Your cart is saved.</p>
      <div className="flex gap-3">
        <button className="btn btn-primary" onClick={() => window.location.reload()}>
          Try again
        </button>
        <Link to="/" className="btn btn-neutral">
          Home
        </Link>
      </div>
    </div>
  );
};

RouteError.propTypes = { inside: PropTypes.bool };

export default RouteError;
