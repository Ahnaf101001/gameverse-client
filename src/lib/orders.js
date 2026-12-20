export const STATUS = {
  pending: ["Checking payment", "badge-warning"],
  approved: ["Approved", "badge-success"],
  rejected: ["Payment not found", "badge-error"],
  cancelled: ["Cancelled", "badge-ghost"],
};

/** Orders from the first version of the site have no status and no date. */
export const normalizeOrder = (order) => ({
  ...order,
  status: STATUS[order.status] ? order.status : "pending",
  orders: Array.isArray(order.orders) ? order.orders : [],
  totalPrice: Number(order.totalPrice) || 0,
  // A MongoDB id starts with its creation time in seconds.
  date: new Date(order.createdAt || parseInt(order._id.slice(0, 8), 16) * 1000),
});
