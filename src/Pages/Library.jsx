import { useState } from "react";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import { FaEye, FaEyeSlash, FaRegCopy } from "react-icons/fa";
import { api } from "../lib/api";
import { money } from "../lib/games";
import { copyText, useLoad, useTitle } from "../lib/hooks";
import { normalizeOrder } from "../lib/orders";
import { useAuth } from "../context/contexts";
import GameCover from "../components/GameCover";
import OrderStatus from "../components/OrderStatus";
import { Empty, ErrorNote, PageLoader } from "../components/Feedback";

const loadOrders = async () => (await api("/dash_board", { signedIn: true })).map(normalizeOrder);

const KeyBox = ({ item }) => {
  const [shown, setShown] = useState(false);
  if (!item.key) {
    return (
      <p className="muted text-sm">
        {item.price === 0 ? "Free to play. Get it from the publisher's own store." : "Your key is being prepared. It will appear here."}
      </p>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg bg-base-300 px-3 py-2 text-sm text-white">
        {shown ? item.key : "•••••-•••••-•••••"}
      </code>
      <button className="btn btn-square btn-ghost btn-sm" onClick={() => setShown(!shown)} aria-label={`${shown ? "Hide" : "Show"} key for ${item.name}`}>
        {shown ? <FaEyeSlash /> : <FaEye />}
      </button>
      <button className="btn btn-square btn-ghost btn-sm" onClick={() => copyText(item.key, "Key copied")} aria-label={`Copy key for ${item.name}`}>
        <FaRegCopy />
      </button>
    </div>
  );
};
KeyBox.propTypes = { item: PropTypes.object.isRequired };

const Library = () => {
  useTitle("My library");
  const { user } = useAuth();
  const { data: orders, error, loading, reload, setData } = useLoad(loadOrders);

  if (!orders) {
    if (loading) return <PageLoader text="Opening your library…" />;
    return (
      <div className="page">
        <ErrorNote text={error.message} onRetry={reload} />
      </div>
    );
  }

  const owned = orders
    .filter((order) => order.status === "approved")
    .flatMap((order) => order.orders.map((item, index) => ({ ...item, id: `${order._id}-${index}` })));

  const cancel = async (order) => {
    if (!window.confirm("Cancel this order? If you already paid, contact the store about your money.")) return;
    try {
      const updated = normalizeOrder(await api(`/dash_board/${order._id}/cancel`, { method: "POST", signedIn: true }));
      setData((old) => old.map((o) => (o._id === updated._id ? updated : o)));
      toast.info("Order cancelled");
    } catch (problem) {
      toast.error(problem.message);
      reload();
    }
  };

  return (
    <div className="page">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="page-title">My library</h1>
        <button className="btn btn-neutral btn-sm" onClick={reload} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>
      {error && (
        <p className="mb-4 text-error" role="alert">
          {error.message}
        </p>
      )}
      {!user.emailVerified && (
        <p className="panel mb-6 p-4 text-sm">Missing an older order? Verify your email on your profile page, then sign in again.</p>
      )}

      {owned.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {owned.map((item) => (
            <li key={item.id} className="panel flex gap-4 p-4">
              <GameCover src={item.image} name={item.name} className="h-28 w-[5.25rem] shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div>
                  <h2 className="text-lg leading-snug">{item.name}</h2>
                  <p className="muted truncate text-sm">{item.category}</p>
                </div>
                <KeyBox item={item} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="No games yet" text="Games appear here once your payment is confirmed." to="/shop" action="Browse games" />
      )}

      {orders.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl">Orders</h2>
          <ul className="panel divide-y divide-white/10">
            {orders.map((order) => (
              <li key={order._id} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="text-white">{order.orders.map((item) => item.name).join(", ")}</p>
                  <p className="muted text-sm">
                    {order.date.toLocaleDateString()}
                    {order.transactionID && `, transaction ${order.transactionID}`}
                  </p>
                </div>
                <span className="tabular-nums">{money(order.totalPrice)}</span>
                <OrderStatus status={order.status} />
                {order.status === "pending" && (
                  <button className="btn btn-ghost btn-sm" onClick={() => cancel(order)}>
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default Library;
