import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { FiCalendar, FiMapPin, FiStar, FiUsers, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import EmptyState from "../components/EmptyState";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewFor, setReviewFor] = useState(null);

  useEffect(() => {
    api
      .get("/bookings")
      .then(({ data }) => setBookings(data.bookings))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  const cancel = async (id) => {
    try {
      const { data } = await api.patch(`/bookings/${id}/cancel`);
      setBookings((current) =>
        current.map((item) => (item._id === id ? data.booking : item)),
      );
      toast.success("Booking cancelled");
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12">
        <div className="image-shimmer h-12 w-64 rounded-xl" />
        <div className="image-shimmer mt-10 h-64 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Your journeys</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.045em] md:text-5xl">
        Trips
      </h1>
      {bookings.length ? (
        <div className="mt-10 space-y-5">
          {bookings.map((booking) => (
            <article
              key={booking._id}
              className="grid overflow-hidden rounded-[26px] border border-ink/10 bg-white md:grid-cols-[280px_1fr]"
            >
              <Link to={`/stays/${booking.listing?._id}`} className="min-h-56">
                <img
                  src={booking.listing?.images?.[0]?.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-col justify-between gap-6 p-6 md:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        booking.status === "confirmed"
                          ? "bg-sage text-ink"
                          : "bg-ink/5 text-ink/45"
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="font-bold">
                      ₹{booking.totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold">
                    {booking.listing?.title || "Property unavailable"}
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-5 text-sm text-ink/55">
                    <span className="flex items-center gap-2">
                      <FiMapPin /> {booking.listing?.city}, {booking.listing?.country}
                    </span>
                    <span className="flex items-center gap-2">
                      <FiCalendar /> {format(new Date(booking.checkIn), "dd MMM")} –{" "}
                      {format(new Date(booking.checkOut), "dd MMM yyyy")}
                    </span>
                    <span className="flex items-center gap-2">
                      <FiUsers /> {booking.guests} guests
                    </span>
                  </div>
                </div>
                {booking.status === "confirmed" && new Date(booking.checkIn) > new Date() && (
                  <button
                    type="button"
                    onClick={() => cancel(booking._id)}
                    className="self-start text-sm font-bold text-coral underline underline-offset-4"
                  >
                    Cancel booking
                  </button>
                )}
                {booking.status === "confirmed" &&
                  new Date(booking.checkOut) <= new Date() && (
                    <button
                      type="button"
                      onClick={() => setReviewFor(booking)}
                      className="self-start text-sm font-bold text-coral underline underline-offset-4"
                    >
                      Rate your stay
                    </button>
                  )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No trips booked"
          message="When a place feels right, choose your dates and it will show up here."
        />
      )}
      {reviewFor && (
        <ReviewDialog booking={reviewFor} onClose={() => setReviewFor(null)} />
      )}
    </div>
  );
}

function ReviewDialog({ booking, onClose }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (comment.trim().length < 10) {
      toast.error("Tell future guests a little more about your stay");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/reviews", {
        listingId: booking.listing._id,
        rating,
        comment: comment.trim(),
      });
      toast.success("Thanks for sharing your experience");
      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Review your stay"
    >
      <form
        onSubmit={submit}
        className="relative w-full max-w-lg rounded-[28px] bg-white p-7 shadow-card md:p-9"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-cream"
          aria-label="Close review form"
        >
          <FiX />
        </button>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">
          Your stay
        </p>
        <h2 className="mt-2 pr-10 font-display text-3xl font-extrabold tracking-[-0.04em]">
          How was {booking.listing.title}?
        </h2>
        <div className="mt-7 flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => setRating(value)}
              className={`grid h-11 w-11 place-items-center rounded-full text-lg transition ${
                value <= rating ? "bg-coral text-white" : "bg-cream text-ink/30"
              }`}
              aria-label={`${value} star${value > 1 ? "s" : ""}`}
            >
              <FiStar fill="currentColor" />
            </button>
          ))}
        </div>
        <label className="mt-6 block">
          <span className="label">Share a few details</span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows="5"
            maxLength="1000"
            className="field resize-none"
            placeholder="What did you love? What should other guests know?"
          />
        </label>
        <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
          {submitting ? "Publishing…" : "Publish review"}
        </button>
      </form>
    </div>
  );
}
