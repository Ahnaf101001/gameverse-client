import { Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "../context/contexts";
import { ErrorNote, PageLoader } from "./Feedback";

const useHere = () => {
  const { pathname, search } = useLocation();
  return pathname + search;
};

export const GameRedirect = ({ to }) => {
  const { id } = useParams();
  return <Navigate to={to(id)} replace />;
};
GameRedirect.propTypes = { to: PropTypes.func.isRequired };

export const PrivateRoute = () => {
  const { user, loading } = useAuth();
  const here = useHere();
  if (loading) return <PageLoader />;
  return user ? <Outlet /> : <Navigate to="/sign_in" state={{ from: here }} replace />;
};

export const AdminRoute = () => {
  const { user, loading, admin, recheckAdmin } = useAuth();
  const here = useHere();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/sign_in" state={{ from: here }} replace />;
  if (admin === "yes") return <Outlet />;
  if (admin === "checking") return <PageLoader text="Checking admin access…" />;
  if (admin === "error") {
    return (
      <div className="page">
        <ErrorNote text="Could not check your admin access." onRetry={recheckAdmin} />
      </div>
    );
  }
  return (
    <div className="page">
      <ErrorNote
        text={
          user.emailVerified
            ? "This page is for admins only."
            : "This page is for admins only. If you are an admin, verify your email first, then sign in again."
        }
      />
    </div>
  );
};
