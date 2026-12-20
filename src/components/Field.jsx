import { forwardRef, useId, useState } from "react";
import PropTypes from "prop-types";
import { FaEye, FaEyeSlash } from "react-icons/fa";

/** A labelled input. Password fields get a show/hide button. */
const Field = forwardRef(({ label, hint, type = "text", as: Tag = "input", ...props }, ref) => {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const isArea = Tag === "textarea";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <Tag
          ref={ref}
          id={id}
          type={isArea ? undefined : isPassword && shown ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`w-full bg-base-200 ${isArea ? "textarea textarea-bordered leading-normal" : "input input-bordered"} ${isPassword ? "pr-12" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={shown ? "Hide what I typed" : "Show what I typed"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-base-content/70 hover:text-white"
          >
            {shown ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="muted mt-1 text-xs">
          {hint}
        </p>
      )}
    </div>
  );
});

Field.displayName = "Field";
Field.propTypes = {
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  type: PropTypes.string,
  as: PropTypes.string,
};

export default Field;
