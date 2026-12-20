import PropTypes from "prop-types";
import { STATUS } from "../lib/orders";

const OrderStatus = ({ status }) => <span className={`badge ${STATUS[status][1]}`}>{STATUS[status][0]}</span>;

OrderStatus.propTypes = { status: PropTypes.oneOf(Object.keys(STATUS)).isRequired };

export default OrderStatus;
