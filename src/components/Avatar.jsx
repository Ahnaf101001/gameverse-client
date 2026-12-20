import { useState } from "react";
import PropTypes from "prop-types";

const Avatar = ({ user, className = "h-9 w-9" }) => {
  const [failed, setFailed] = useState(null);
  const name = user.displayName || user.email || "?";
  if (user.photoURL && failed !== user.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(user.photoURL)}
        className={`rounded-full object-cover ${className}`}
      />
    );
  }
  return (
    <span className={`flex items-center justify-center rounded-full bg-neutral font-display font-bold text-primary ${className}`}>
      {name[0].toUpperCase()}
    </span>
  );
};

Avatar.propTypes = { user: PropTypes.object.isRequired, className: PropTypes.string };

export default Avatar;
