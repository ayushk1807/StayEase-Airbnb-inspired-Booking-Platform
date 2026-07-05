import { FiCompass } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function EmptyState({
  title,
  message,
  action = "Explore stays",
  to = "/",
}) {
  return (
    <div className="mx-auto max-w-lg py-24 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-sage text-2xl">
        <FiCompass />
      </span>
      <h2 className="mt-6 font-display text-2xl font-extrabold">{title}</h2>
      <p className="mt-3 leading-7 text-ink/55">{message}</p>
      <Link to={to} className="btn-primary mt-7">{action}</Link>
    </div>
  );
}

