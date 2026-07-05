import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiCalendar,
  FiCheck,
  FiChevronLeft,
  FiHeart,
  FiHome,
  FiMapPin,
  FiShare2,
  FiStar,
  FiUsers,
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import { demoListings } from "../utils/demoData";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";

export default function ListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { ids, toggle } = useWishlist();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    const demo = demoListings.find((item) => item._id === id);
    if (demo) {
      setListing(demo);
      setReviews([]);
      setLoading(false);
      return;
    }
    api
      .get(`/listings/${id}`)
      .then(({ data }) => {
        setListing(data.listing);
        setReviews(data.reviews);
      })
      .catch(() => navigate("/404", { replace: true }))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const nights = useMemo(() => {
    if (!booking.checkIn || !booking.checkOut) return 0;
    return Math.max(
      Math.ceil(
        (new Date(booking.checkOut) - new Date(booking.checkIn)) / 86400000,
      ),
      0,
    );
  }, [booking.checkIn, booking.checkOut]);

  const reserve = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/stays/${id}` } } });
      return;
    }
    if (id.startsWith("demo-")) {
      toast("This preview stay cannot be booked. Return home to choose a live listing.");
      return;
    }
    if (nights < 1) {
      toast.error("Choose your check-in and checkout dates");
      return;
    }
    setReserving(true);
    try {
      await api.post("/bookings", { listingId: id, ...booking });
      toast.success("Your stay is confirmed");
      navigate("/bookings");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setReserving(false);
    }
  };

  if (loading || !listing) {
    return (
      <div className="container-page py-10">
        <div className="image-shimmer h-[55vh] rounded-[28px]" />
      </div>
    );
  }

  const images = listing.images || [];
  const saved = ids.has(listing._id);
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="container-page py-7 md:py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-ink/60 hover:text-ink"
      >
        <FiChevronLeft /> Back to stays
      </button>

      <div className="grid h-[55vh] min-h-[390px] gap-2 overflow-hidden rounded-[28px] md:grid-cols-2">
        <img src={images[0]?.url} alt={listing.title} className="h-full w-full object-cover" />
        <div className="hidden grid-cols-2 gap-2 md:grid">
          {[1, 2, 3, 4].map((index) => (
            <img
              key={index}
              src={images[index % images.length]?.url}
              alt=""
              className="h-full min-h-0 w-full object-cover"
            />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div>
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-coral">
                <FiMapPin /> {listing.city}, {listing.country}
              </p>
              <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-[-0.045em] md:text-5xl">
                {listing.title}
              </h1>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-ink/60">
                <span className="flex items-center gap-2"><FiUsers /> Up to {listing.guests} guests</span>
                <span className="flex items-center gap-2"><FiHome /> {listing.bedrooms} bedrooms · {listing.bathrooms} baths</span>
                <span className="flex items-center gap-2"><FiStar fill="currentColor" /> {listing.rating || "New"} ({listing.reviewCount || 0} reviews)</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary !px-3" aria-label="Share">
                <FiShare2 />
              </button>
              <button
                type="button"
                onClick={() => toggle(listing)}
                className={`btn-secondary !px-3 ${saved ? "!bg-coral !text-white" : ""}`}
                aria-label="Save"
              >
                <FiHeart fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          <div className="mt-9 flex items-center gap-4 border-y border-ink/10 py-6">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-sage font-display text-lg font-extrabold">
              {listing.host?.name?.[0] || "H"}
            </span>
            <div>
              <p className="font-bold">Hosted by {listing.host?.name || "a local host"}</p>
              <p className="text-sm text-ink/50">A thoughtful StayEase host</p>
            </div>
          </div>

          <p className="mt-8 whitespace-pre-line text-[17px] leading-8 text-ink/70">
            {listing.description}
          </p>

          <section className="mt-10">
            <h2 className="font-display text-2xl font-extrabold">What this place offers</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {listing.amenities?.map((amenity) => (
                <div key={amenity} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-4">
                  <FiCheck className="text-coral" />
                  <span className="font-medium">{amenity}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12 border-t border-ink/10 pt-10">
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
              <FiStar fill="currentColor" /> {listing.rating || "New"} · {listing.reviewCount || 0} reviews
            </h2>
            {reviews.length ? (
              <div className="mt-7 grid gap-7 sm:grid-cols-2">
                {reviews.map((review) => (
                  <article key={review._id}>
                    <p className="font-bold">{review.user?.name}</p>
                    <p className="mt-2 leading-7 text-ink/60">{review.comment}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-ink/50">No written reviews yet. This place is waiting for its first story.</p>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-[26px] border border-ink/10 bg-white p-6 shadow-card lg:sticky lg:top-6">
          <p className="text-lg">
            <strong className="font-display text-2xl">₹{Number(listing.price).toLocaleString("en-IN")}</strong>
            <span className="text-ink/50"> / night</span>
          </p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-ink/15">
            <div className="grid grid-cols-2 divide-x divide-ink/15">
              <DateField
                label="Check in"
                value={booking.checkIn}
                min={today}
                onChange={(value) => setBooking((item) => ({ ...item, checkIn: value }))}
              />
              <DateField
                label="Check out"
                value={booking.checkOut}
                min={booking.checkIn || today}
                onChange={(value) => setBooking((item) => ({ ...item, checkOut: value }))}
              />
            </div>
            <label className="block border-t border-ink/15 px-4 py-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider">Guests</span>
              <select
                value={booking.guests}
                onChange={(event) => setBooking((item) => ({ ...item, guests: Number(event.target.value) }))}
                className="mt-1 w-full bg-white text-sm outline-none"
              >
                {Array.from({ length: listing.guests }, (_, index) => index + 1).map(
                  (number) => <option key={number} value={number}>{number} guest{number > 1 ? "s" : ""}</option>,
                )}
              </select>
            </label>
          </div>
          <button type="button" onClick={reserve} disabled={reserving} className="mt-5 w-full rounded-full bg-coral py-3.5 font-bold text-white transition hover:bg-[#db5c49] disabled:opacity-60">
            {reserving ? "Reserving…" : "Reserve"}
          </button>
          <p className="mt-3 text-center text-xs text-ink/45">You won&apos;t be charged yet</p>
          {nights > 0 && (
            <div className="mt-6 space-y-3 border-t border-ink/10 pt-5 text-sm">
              <div className="flex justify-between text-ink/60">
                <span>₹{Number(listing.price).toLocaleString("en-IN")} × {nights} nights</span>
                <span>₹{(listing.price * nights).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-4 font-bold">
                <span>Total</span>
                <span>₹{(listing.price * nights).toLocaleString("en-IN")}</span>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function DateField({ label, value, min, onChange }) {
  return (
    <label className="px-4 py-3">
      <span className="block text-[10px] font-bold uppercase tracking-wider">{label}</span>
      <input
        type="date"
        value={value}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full bg-white text-xs outline-none"
      />
    </label>
  );
}
