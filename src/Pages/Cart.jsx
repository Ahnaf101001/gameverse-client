import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { FaRegCopy, FaTrash } from "react-icons/fa";
import { useAuth, useCatalog, useStore } from "../context/contexts";
import { api } from "../lib/api";
import { money } from "../lib/games";
import { copyText, useTitle } from "../lib/hooks";
import Field from "../components/Field";
import GameCover from "../components/GameCover";
import { Price } from "../components/GameBits";
import { Empty, ErrorNote, PageLoader } from "../components/Feedback";

const PAY_TO = "01754626402";
const TAKA_RATE = Number(import.meta.env.VITE_USD_TO_BDT) || 0;

const Line = ({ label, value, strong }) => (
  <div className={`flex justify-between gap-4 tabular-nums ${strong ? "border-t border-white/10 pt-3 text-lg font-semibold text-white" : ""}`}>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
);
Line.propTypes = { label: PropTypes.string, value: PropTypes.string, strong: PropTypes.bool };

const Cart = () => {
  useTitle("Cart");
  const { cart, removeFromCart, clearCart } = useStore();
  const { loading, error, slow, reload } = useCatalog();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState("");
  const [quote, setQuote] = useState({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);

  // The server works out every total, so this is exactly what will be charged.
  const ids = cart.map((game) => game._id).join(",");
  useEffect(() => {
    if (!ids) return undefined;
    let current = true;
    setQuote({ data: null, error: null });
    api("/checkout/quote", { method: "POST", isRead: true, body: { items: ids.split(","), promoCode: promo || undefined } }).then(
      (data) => current && setQuote({ data, error: null }),
      (problem) => {
        if (!current) return;
        if (promo && problem.status === 400) {
          toast.error(problem.message);
          setPromo("");
        } else {
          setQuote({ data: null, error: problem.message });
        }
      }
    );
    return () => {
      current = false;
    };
  }, [ids, promo, attempt]);

  if (loading) return <PageLoader text={slow ? "The store is waking up. This can take up to a minute." : undefined} />;
  if (error) {
    return (
      <div className="page">
        <ErrorNote text="The store did not answer." onRetry={reload} />
      </div>
    );
  }
  if (!cart.length) {
    return (
      <div className="page">
        <h1 className="page-title mb-6">Cart</h1>
        <Empty title="Your cart is empty" to="/shop" action="Browse games" />
      </div>
    );
  }

  const total = quote.data?.total;
  const free = total === 0;

  const recheck = () => {
    reload();
    setAttempt((count) => count + 1);
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    setSending(true);
    try {
      const { order } = await api("/dash_board", {
        method: "POST",
        signedIn: true,
        body: {
          items: ids.split(","),
          promoCode: promo || undefined,
          expectedTotal: total,
          phoneNumber: form.get("phone") || undefined,
          transactionID: form.get("trx") || undefined,
        },
      });
      clearCart();
      toast.success(order.status === "approved" ? "Added to your library" : "Order placed. We will check your payment.");
      navigate("/dash_board");
    } catch (problem) {
      toast.error(problem.message);
      setSending(false);
      // A price or a game may have changed, so show the new numbers.
      if (problem.status === 409) recheck();
    }
  };

  return (
    <div className="page">
      <h1 className="page-title mb-6">Cart</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
        <ul className="panel divide-y divide-white/10">
          {cart.map((game) => (
            <li key={game._id} className="flex items-center gap-4 p-4">
              <GameCover src={game.image} name={game.name} className="h-24 w-[4.5rem] shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <Link to={`/details/${game._id}`} className="link-hover font-display font-bold text-white">
                  {game.name}
                </Link>
                <p className="muted truncate text-sm">{game.company}</p>
                <Price game={game} />
              </div>
              <button className="btn btn-square btn-ghost btn-sm" onClick={() => removeFromCart(game._id)} aria-label={`Remove ${game.name}`}>
                <FaTrash />
              </button>
            </li>
          ))}
        </ul>

        <section className="panel space-y-5 p-5" aria-label="Checkout">
          <h2 className="text-xl">Order summary</h2>
          {quote.error ? (
            <ErrorNote text={quote.error} onRetry={recheck} />
          ) : !quote.data ? (
            <div className="space-y-3" role="status" aria-label="Working out your total">
              <div className="skeleton h-5" />
              <div className="skeleton h-8" />
            </div>
          ) : (
            <dl className="space-y-2">
              <Line label={`Games (${cart.length})`} value={money(quote.data.subtotal)} />
              {quote.data.saleDiscount > 0 && <Line label="Sale discount" value={`-${money(quote.data.saleDiscount)}`} />}
              {quote.data.promoDiscount > 0 && (
                <Line label={`${quote.data.promoCode} (-${quote.data.promoPercent}%)`} value={`-${money(quote.data.promoDiscount)}`} />
              )}
              <Line label="Total" value={money(total)} strong />
              {TAKA_RATE > 0 && !free && <Line label="In taka" value={`৳${Math.ceil(total * TAKA_RATE).toLocaleString("en-US")}`} />}
            </dl>
          )}

          {promo ? (
            <p className="text-sm">
              Code <strong>{promo}</strong>{" "}
              <button className="link text-primary" onClick={() => setPromo("")}>
                Remove
              </button>
            </p>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setPromo(promoInput.trim().toUpperCase());
              }}
            >
              <input
                aria-label="Promo code"
                placeholder="Promo code"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
                className="input input-sm input-bordered min-w-0 flex-1 bg-base-200"
              />
              <button className="btn btn-neutral btn-sm" disabled={!promoInput.trim()}>
                Apply
              </button>
            </form>
          )}

          {authLoading ? (
            <div className="skeleton h-12" />
          ) : !user ? (
            <Link to="/sign_in" state={{ from: "/orders" }} className="btn btn-primary w-full">
              Sign in to check out
            </Link>
          ) : (
            <form onSubmit={placeOrder} className="space-y-4 border-t border-white/10 pt-5">
              {/* Stays mounted while the total refreshes, so typed details are not lost. */}
              {!free && (
                <>
                  <ol className="list-inside list-decimal space-y-2 text-sm">
                    <li>Open bKash or Nagad and choose Send Money.</li>
                    <li>
                      Send the total to{" "}
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 font-semibold text-primary"
                        onClick={() => copyText(PAY_TO, "Number copied")}
                        aria-label={`Copy payment number ${PAY_TO}`}
                      >
                        {PAY_TO} <FaRegCopy aria-hidden="true" />
                      </button>
                    </li>
                    <li>Enter the number you paid from and the transaction ID.</li>
                  </ol>
                  <Field
                    label="Number you paid from"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="01712345678"
                    pattern="[+0-9 \-]{11,18}"
                    title="A Bangladeshi mobile number, like 01712345678"
                    required
                  />
                  <Field
                    label="Transaction ID"
                    name="trx"
                    autoComplete="off"
                    placeholder="9AB7XYZ123"
                    pattern="\s*[A-Za-z0-9]{8,12}\s*"
                    title="8 to 12 letters and numbers"
                    hint="You find it in the confirmation message."
                    required
                  />
                </>
              )}
              <button className="btn btn-primary w-full" disabled={!quote.data || sending}>
                {sending && <span className="loading loading-spinner loading-sm" />}
                {free ? "Add to my library" : "Place order"}
              </button>
              {!free && <p className="muted text-sm">We check each payment by hand. Your keys then appear in your library.</p>}
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

export default Cart;
