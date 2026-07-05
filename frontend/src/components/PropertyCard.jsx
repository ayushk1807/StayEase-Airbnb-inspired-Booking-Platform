import { Link } from "react-router-dom";
import { FiHeart, FiMapPin, FiStar } from "react-icons/fi";
import { useWishlist } from "../context/WishlistContext";

export default function PropertyCard({ listing }) {
  const { ids, toggle } = useWishlist();
  const saved = ids.has(listing._id);

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[1.2/1] overflow-hidden rounded-[24px] bg-sage">
        <Link to={`/stays/${listing._id}`} aria-label={listing.title}>
          <img
            src={listing.images?.[0]?.url}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggle(listing)}
          className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full backdrop-blur transition hover:scale-105 ${
            saved ? "bg-coral text-white" : "bg-white/90 text-ink"
          }`}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <FiHeart fill={saved ? "currentColor" : "none"} />
        </button>
        {listing.rating >= 4.9 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold backdrop-blur">
            Guest favourite
          </span>
        )}
      </div>
      <Link to={`/stays/${listing._id}`} className="block pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-[17px] font-bold tracking-tight">
              {listing.title}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-sm text-ink/55">
              <FiMapPin size={13} />
              {listing.city}, {listing.country}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
            <FiStar fill="currentColor" size={13} />
            {listing.rating?.toFixed?.(2) || "New"}
          </span>
        </div>
        <p className="mt-3 text-sm">
          <span className="font-bold">₹{Number(listing.price).toLocaleString("en-IN")}</span>
          <span className="text-ink/50"> night</span>
        </p>
      </Link>
    </article>
  );
}

