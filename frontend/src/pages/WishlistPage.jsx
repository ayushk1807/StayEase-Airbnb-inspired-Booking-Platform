import EmptyState from "../components/EmptyState";
import PropertyCard from "../components/PropertyCard";
import { useWishlist } from "../context/WishlistContext";

export default function WishlistPage() {
  const { listings } = useWishlist();

  return (
    <div className="container-page py-12">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Saved for later</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.045em] md:text-5xl">
        Your wishlists
      </h1>
      {listings.length ? (
        <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <PropertyCard key={listing._id} listing={listing} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nothing saved—yet"
          message="Tap the heart on any place that catches your eye. We'll keep it safe here."
        />
      )}
    </div>
  );
}

