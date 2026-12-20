import { Outlet, ScrollRestoration, useNavigation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";

const Root = () => {
  const { state } = useNavigation();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-50 rounded-btn bg-primary px-4 py-2 text-primary-content focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        Skip to content
      </a>
      <NavBar />
      {state === "loading" && <progress className="progress progress-primary fixed inset-x-0 top-0 z-50 h-0.5" />}
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer theme="dark" position="bottom-left" autoClose={3500} limit={3} />
      <ScrollRestoration />
    </div>
  );
};

export default Root;
