import { Navigate, createBrowserRouter } from "react-router-dom";
import Root from "./Root";
import RouteError from "./components/RouteError";
import { PageLoader } from "./components/Feedback";
import { AdminRoute, GameRedirect, PrivateRoute } from "./components/Guards";

const page = (load) => async () => ({ Component: (await load()).default });
const go = (to) => <Navigate to={to} replace />;

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    hydrateFallbackElement: <PageLoader />,
    errorElement: <RouteError />,
    children: [
      {
        // Errors inside a page keep the menu and footer on screen.
        errorElement: <RouteError inside />,
        children: [
          { index: true, lazy: page(() => import("./Pages/Home")) },
          { path: "shop", lazy: page(() => import("./Pages/Shop")) },
          { path: "deals", lazy: page(() => import("./Pages/Deals")) },
          { path: "details/:id", lazy: page(() => import("./Pages/GameDetails")) },
          { path: "wishlist", lazy: page(() => import("./Pages/Wishlist")) },
          { path: "orders", lazy: page(() => import("./Pages/Cart")) },
          { path: "sign_in", lazy: page(() => import("./Pages/SignIn")) },
          { path: "sign_up", lazy: page(() => import("./Pages/SignUp")) },
          { path: "admin_sign_up", lazy: page(() => import("./Pages/AdminClaim")) },
          {
            element: <PrivateRoute />,
            children: [
              { path: "dash_board", lazy: page(() => import("./Pages/Library")) },
              { path: "profile", lazy: page(() => import("./Pages/Profile")) },
            ],
          },
          {
            element: <AdminRoute />,
            children: [
              { path: "admin_dash_board", lazy: page(() => import("./Pages/AdminOrders")) },
              { path: "admin_shop", lazy: page(() => import("./Pages/AdminGames")) },
              { path: "admin_panel", lazy: page(() => import("./Pages/AdminPeople")) },
            ],
          },
          // Short names, and addresses from the first version of the site.
          { path: "cart", element: go("/orders") },
          { path: "library", element: go("/dash_board") },
          { path: "dashboard", element: go("/dash_board") },
          { path: "update_profile", element: go("/profile") },
          { path: "admin", element: go("/admin_dash_board") },
          { path: "admin_sign_in", element: <Navigate to="/sign_in" state={{ from: "/admin_dash_board" }} replace /> },
          { path: "add_game", element: go("/admin_shop?new=1") },
          { path: "update_game/:id", element: <GameRedirect to={(id) => `/admin_shop?edit=${id}`} /> },
          { path: "purchase/:id", element: <GameRedirect to={(id) => `/details/${id}`} /> },
          { path: "*", lazy: page(() => import("./Pages/NotFound")) },
        ],
      },
    ],
  },
]);
