import { useState } from "react";
import { toast } from "react-toastify";
import { useCatalog } from "../context/contexts";
import { api } from "../lib/api";
import { money } from "../lib/games";
import { useLoad, useTitle } from "../lib/hooks";
import { STATUS, normalizeOrder } from "../lib/orders";
import OrderStatus from "../components/OrderStatus";
import { Empty, ErrorNote, PageLoader } from "../components/Feedback";

const loadOrders = async () => (await api("/admin/orders", { signedIn: true })).map(normalizeOrder);

const missingKeys = (order) =>
  order.status === "approved" ? order.orders.filter((item) => !item.key && item.price > 0).length : 0;

const AdminOrders = () => {
  useTitle("Orders");
  const { games } = useCatalog();
  const { data: orders, error, loading, reload, setData } = useLoad(loadOrders);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState(null);

  if (!orders) {
    if (loading) return <PageLoader text="Loading orders…" />;
    return (
      <div className="page">
        <ErrorNote text={error.message} onRetry={reload} />
      </div>
    );
  }

  const approved = orders.filter((order) => order.status === "approved");
  const stats = [
    ["Approved sales", money(approved.reduce((sum, order) => sum + order.totalPrice, 0))],
    ["Waiting for approval", orders.filter((order) => order.status === "pending").length],
    ["All orders", orders.length],
    ["Games in store", games.length],
    ["Games on sale", games.filter((game) => game.discountPercent > 0).length],
  ];

  const needle = query.trim().toLowerCase();
  const shown = orders.filter(
    (order) =>
      (!status || order.status === status) &&
      [order._id, order.email, order.phoneNumber, order.transactionID, ...order.orders.map((item) => item.name)]
        .join(" ")
        .toLowerCase()
        .includes(needle)
  );

  const act = async (order, action) => {
    if (action === "reject" && !window.confirm("Reject this order? Do this only when you cannot find the payment.")) return;
    setBusyId(order._id);
    try {
      const updated = normalizeOrder(await api(`/admin/orders/${order._id}/${action}`, { method: "POST", signedIn: true }));
      setData((old) => old.map((o) => (o._id === updated._id ? updated : o)));
      const missing = missingKeys(updated);
      if (action === "reject") toast.info("Order rejected");
      else if (missing) toast.warning(`Approved, but ${missing} ${missing === 1 ? "game has" : "games have"} no key in stock`);
      else toast.success("Approved. The customer has the keys.");
    } catch (problem) {
      toast.error(problem.message);
      reload();
    }
    setBusyId(null);
  };

  return (
    <div className="page">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-neutral btn-sm" onClick={reload} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <dl className="panel mb-6 grid grid-cols-2 gap-x-6 gap-y-5 p-5 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="muted text-sm">{label}</dt>
            <dd className="font-display text-2xl font-bold tabular-nums text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search email, phone, transaction ID or game"
          aria-label="Search orders"
          className="input input-bordered w-full bg-base-200 sm:flex-1"
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Status" className="select select-bordered bg-base-200">
          <option value="">All statuses</option>
          {Object.entries(STATUS).map(([key, [label]]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {shown.length === 0 ? (
        <Empty title={orders.length ? "No orders match" : "No orders yet"} />
      ) : (
        <ul className="panel divide-y divide-white/10">
          {shown.map((order) => {
            const busy = busyId === order._id;
            const missing = missingKeys(order);
            return (
              <li key={order._id} className="grid gap-4 p-4 lg:grid-cols-[1.2fr_1.5fr_auto] lg:items-center">
                <div className="min-w-0 text-sm">
                  <p className="break-all font-medium text-white">{order.email}</p>
                  <p className="muted">{order.date.toLocaleString()}</p>
                  {order.transactionID && (
                    <p>
                      <span className="muted">Transaction</span> <code className="select-all text-white">{order.transactionID}</code>{" "}
                      <span className="muted">from</span> {order.phoneNumber}
                    </p>
                  )}
                </div>
                <div className="min-w-0 text-sm">
                  <ul>
                    {order.orders.map((item, index) => (
                      <li key={index} className="flex justify-between gap-4">
                        <span>{item.name}</span>
                        <span className="tabular-nums">{money(item.price)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 flex justify-between gap-4 border-t border-white/10 pt-1 font-semibold text-white">
                    <span>Total{order.promoCode && ` (${order.promoCode})`}</span>
                    <span className="tabular-nums">{money(order.totalPrice)}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 lg:w-64 lg:justify-end">
                  <OrderStatus status={order.status} />
                  {order.status === "pending" && (
                    <>
                      <button className="btn btn-success btn-sm" disabled={busy} onClick={() => act(order, "approve")}>
                        Approve
                      </button>
                      <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act(order, "reject")}>
                        Reject
                      </button>
                    </>
                  )}
                  {missing > 0 && (
                    <button className="btn btn-accent btn-sm" disabled={busy} onClick={() => act(order, "approve")}>
                      Send {missing} missing {missing === 1 ? "key" : "keys"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminOrders;
