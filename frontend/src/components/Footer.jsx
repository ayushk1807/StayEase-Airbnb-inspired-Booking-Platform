import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-extrabold">StayEase</p>
          <p className="mt-4 max-w-sm leading-7 text-white/60">
            Characterful homes, thoughtful hosts, and fewer tabs between you and
            a genuinely good trip.
          </p>
        </div>
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-white/40">
            Explore
          </p>
          <div className="space-y-3 text-sm">
            <Link className="block hover:text-coral" to="/">Find a stay</Link>
            <Link className="block hover:text-coral" to="/wishlist">Wishlists</Link>
            <Link className="block hover:text-coral" to="/bookings">Your trips</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-white/40">
            Hosting
          </p>
          <Link
            to="/host/new"
            className="inline-flex items-center gap-2 border-b border-white/30 pb-1 font-semibold hover:border-coral hover:text-coral"
          >
            Share your place <FiArrowUpRight />
          </Link>
        </div>
      </div>
      <div className="container-page flex flex-wrap justify-between gap-3 border-t border-white/10 py-5 text-xs text-white/45">
        <span>© {new Date().getFullYear()} StayEase</span>
        <span>Made for memorable detours.</span>
      </div>
    </footer>
  );
}

