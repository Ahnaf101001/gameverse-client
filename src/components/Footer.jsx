import { Link } from "react-router-dom";

const LINKS = [
  ["/shop", "Shop"],
  ["/deals", "Deals"],
  ["/dash_board", "My library"],
  ["/admin", "Admin"],
];

const Footer = () => (
  <footer className="mt-12 border-t border-white/10 bg-base-300">
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="text-sm">
        <p className="font-display text-lg font-bold text-white">GameVerse</p>
        <p className="muted">© {new Date().getFullYear()} Khan Tech. Providing reliable tech since 1992.</p>
      </div>
      <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Footer">
        {LINKS.map(([to, label]) => (
          <Link key={to} to={to} className="link-hover">
            {label}
          </Link>
        ))}
      </nav>
    </div>
  </footer>
);

export default Footer;
