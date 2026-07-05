import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

export default function NotFoundPage() {
  return (
    <div className="container-page grid min-h-[65vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-8xl font-extrabold tracking-[-0.08em] text-sage">404</p>
        <h1 className="-mt-5 font-display text-3xl font-extrabold">This place is off the map</h1>
        <p className="mx-auto mt-4 max-w-md leading-7 text-ink/55">
          The stay you were looking for may have moved, or the trail simply ends here.
        </p>
        <Link to="/" className="btn-primary mt-7"><FiArrowLeft /> Back to exploring</Link>
      </div>
    </div>
  );
}

