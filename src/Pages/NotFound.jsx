import { useTitle } from "../lib/hooks";
import { Empty } from "../components/Feedback";

const NotFound = () => {
  useTitle("Page not found");
  return (
    <div className="page">
      <Empty title="This page does not exist" text="The link may be old or mistyped." to="/" action="Go home" />
    </div>
  );
};

export default NotFound;
