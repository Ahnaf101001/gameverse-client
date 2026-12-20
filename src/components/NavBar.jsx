import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaBars, FaRegHeart, FaShoppingCart } from "react-icons/fa";
import { useAuth, useStore } from "../context/contexts";
import Avatar from "./Avatar";

const Item = ({ to, children }) => (
  <li>
    <NavLink to={to} end={to === "/"} className={({ isActive }) => (isActive ? "!bg-primary/15 text-primary" : "")}>
      {children}
    </NavLink>
  </li>
);
Item.propTypes = { to: PropTypes.string.isRequired, children: PropTypes.node };

const CountLink = ({ to, label, count, children }) => (
  <Link to={to} className="btn btn-circle btn-ghost btn-sm sm:btn-md" aria-label={`${label}: ${count}`} title={label}>
    <span className="indicator text-lg">
      {children}
      {count > 0 && <span className="badge indicator-item badge-primary badge-xs px-1 py-1.5 tabular-nums">{count}</span>}
    </span>
  </Link>
);
CountLink.propTypes = {
  to: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  children: PropTypes.node,
};

const StoreLinks = () => (
  <>
    <Item to="/">Home</Item>
    <Item to="/shop">Shop</Item>
    <Item to="/deals">Deals</Item>
  </>
);

const NavBar = () => {
  const { user, loading, isAdmin, logOut } = useAuth();
  const { cart, wishlist } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const header = useRef(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const closeAll = () => header.current?.querySelectorAll("details[open]").forEach((menu) => menu.removeAttribute("open"));
    const onDown = (event) => !event.target.closest("details") && closeAll();
    const onKey = (event) => event.key === "Escape" && closeAll();
    closeAll();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pathname]);

  // Sign out once the home page is showing. Otherwise a private page would send
  // the visitor to the sign-in page.
  const signOutNow = () => {
    setLeaving(true);
    navigate("/");
  };
  useEffect(() => {
    if (!leaving || pathname !== "/") return;
    setLeaving(false);
    logOut().then(
      () => toast.info("You are signed out"),
      () => toast.error("Could not sign out. Please try again.")
    );
  }, [leaving, pathname, logOut]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-base-300/95" ref={header}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-1 px-2 sm:gap-2 sm:px-6" aria-label="Main">
        <details className="dropdown md:hidden">
          <summary className="btn btn-circle btn-ghost btn-sm" aria-label="Menu">
            <FaBars className="text-lg" />
          </summary>
          <ul className="menu dropdown-content mt-3 w-56 rounded-box border border-white/10 bg-base-100 p-2 shadow-xl">
            <StoreLinks />
          </ul>
        </details>

        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-white sm:text-2xl">
          <img src="/favicon.png" alt="" className="h-8 w-8" />
          GameVerse
        </Link>

        <ul className="menu menu-horizontal ml-4 hidden gap-1 md:flex">
          <StoreLinks />
        </ul>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <CountLink to="/wishlist" label="Wishlist" count={wishlist.length}>
            <FaRegHeart />
          </CountLink>
          <CountLink to="/orders" label="Cart" count={cart.length}>
            <FaShoppingCart />
          </CountLink>

          {/* Keeps its width, so nothing moves while the session loads. */}
          <div className="flex min-w-[4.5rem] justify-end">
            {loading ? (
              <span className="skeleton h-9 w-9 rounded-full" aria-hidden="true" />
            ) : user ? (
              <details className="dropdown dropdown-end">
                <summary className="btn btn-circle btn-ghost h-10 min-h-0 w-10" aria-label="Account menu">
                  <Avatar user={user} />
                </summary>
                <ul className="menu dropdown-content mt-3 w-60 rounded-box border border-white/10 bg-base-100 p-2 shadow-xl">
                  <li className="menu-title truncate">{user.displayName || user.email}</li>
                  <Item to="/dash_board">My library</Item>
                  <Item to="/profile">Profile</Item>
                  {isAdmin && (
                    <>
                      <li className="menu-title">Admin</li>
                      <Item to="/admin_dash_board">Orders</Item>
                      <Item to="/admin_shop">Games and keys</Item>
                      <Item to="/admin_panel">Admins</Item>
                    </>
                  )}
                  <li className="mt-1 border-t border-white/10 pt-1">
                    <button onClick={signOutNow}>Sign out</button>
                  </li>
                </ul>
              </details>
            ) : (
              <Link to="/sign_in" className="btn btn-primary btn-sm whitespace-nowrap">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
