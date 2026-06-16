import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { GoHome } from "react-icons/go";
import { FaShoppingBasket, FaUserShield } from "react-icons/fa";
import { MdDashboardCustomize, MdShoppingCart } from "react-icons/md";
import { ImProfile } from "react-icons/im";
import { IoMdPricetags } from "react-icons/io";
import { IoGameController } from "react-icons/io5";

const NavBar = () => {
  const { user, isAdmin, logOut } = useContext(AuthContext);

  const handleLogOut = () => {
    logOut()
      .then(() => console.log("user logged out"))
      .catch(console.error);
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-1 text-xl ${isActive ? "text-indigo-400" : "text-white"} hover:text-indigo-400`;

  const NavLinks = (
    <>
      <li>
        <NavLink to="/" className={linkClass}>
          <GoHome /> Home
        </NavLink>
      </li>
      <li>
        <NavLink to="/shop" className={linkClass}>
          <MdShoppingCart /> Shop
        </NavLink>
      </li>
      <li>
        <NavLink to="/deals" className={linkClass}>
          <IoMdPricetags /> Deals
        </NavLink>
      </li>

      {user && !isAdmin && (
        <>
          <li>
            <NavLink to="/profile" className={linkClass}>
              <ImProfile /> Profile
            </NavLink>
          </li>
          <li>
            <NavLink to="/dash_board" className={linkClass}>
              <MdDashboardCustomize /> Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/orders" className={linkClass}>
              <FaShoppingBasket /> Orders
            </NavLink>
          </li>
        </>
      )}

      {user && isAdmin && (
        <>
          <li>
            <NavLink to="/admin_shop" className={linkClass}>
              <MdShoppingCart /> Admin Shop
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin_dash_board" className={linkClass}>
              <MdDashboardCustomize /> Admin Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/add_game" className={linkClass}>
              <IoGameController /> Add Game
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin_panel" className={linkClass}>
              <FaUserShield /> Admin Panel
            </NavLink>
          </li>
        </>
      )}
    </>
  );

  return (
    <div className="navbar glass mb-[60px] sm:mb-[100px]">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
          </div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-gray-900 rounded-box w-52 gap-1">
            {NavLinks}
          </ul>
        </div>
        <div className="flex items-center gap-4">
          <img className="h-[40px]" src="https://i.ibb.co.com/L1GSjRB/icons8-game-controller-64.png" alt="Game Verse" />
          <Link to="/" className="text-3xl font-bold text-white">
            <span className="text-indigo-900">G</span>ame <span className="text-indigo-900">V</span>erse
          </Link>
        </div>
      </div>

      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-1">
          {NavLinks}
        </ul>
      </div>

      <div className="navbar-end flex gap-3">
        {user ? (
          <>
            {isAdmin && (
              <span className="badge badge-warning text-xs font-bold mr-1">ADMIN</span>
            )}
            <div tabIndex={0} role="button" className="tooltip tooltip-bottom avatar" data-tip={user.displayName || user.email}>
              <div className="w-10 rounded-full">
                <img
                  className="min-w-full min-h-full"
                  alt="User Avatar"
                  src={user.photoURL || "https://i.ibb.co.com/L1GSjRB/icons8-game-controller-64.png"}
                />
              </div>
            </div>
            <button
              onClick={handleLogOut}
              className="btn btn-sm sm:btn-md bg-indigo-400 text-sm sm:text-xl border-2 border-indigo-400 hover:bg-white hover:border-indigo-400 hover:text-indigo-400 cursor-pointer"
            >
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/sign_in"
              className="btn btn-sm sm:btn-md bg-indigo-400 text-sm sm:text-xl border-2 text-white border-indigo-400 hover:bg-white hover:border-indigo-400 hover:text-indigo-400 whitespace-nowrap"
            >
              <span className="hidden sm:inline">Sign Up/Sign In</span>
              <span className="sm:hidden">Sign In</span>
            </Link>
            <Link
              to="/admin_sign_in"
              className="btn btn-sm sm:btn-md bg-yellow-500 text-sm sm:text-xl border-2 text-white border-yellow-500 hover:bg-white hover:border-yellow-500 hover:text-yellow-500"
            >
              Admin
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default NavBar;