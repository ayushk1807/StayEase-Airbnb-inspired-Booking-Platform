import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import EmptyState from "../components/EmptyState";

export default function HostPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/listings/mine")
      .then(({ data }) => setListings(data.listings))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (listing) => {
    if (!window.confirm(`Delete “${listing.title}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/listings/${listing._id}`);
      setListings((items) => items.filter((item) => item._id !== listing._id));
      toast.success("Property deleted");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Hosting</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.045em] md:text-5xl">
            Your properties
          </h1>
        </div>
        <Link to="/host/new" className="btn-primary"><FiPlus /> Add a property</Link>
      </div>

      {loading ? (
        <div className="image-shimmer mt-10 h-64 rounded-3xl" />
      ) : listings.length ? (
        <div className="mt-10 overflow-hidden rounded-[26px] border border-ink/10 bg-white">
          {listings.map((listing, index) => (
            <article
              key={listing._id}
              className={`flex flex-col gap-5 p-5 sm:flex-row sm:items-center ${
                index ? "border-t border-ink/10" : ""
              }`}
            >
              <img
                src={listing.images?.[0]?.url}
                alt=""
                className="h-40 w-full rounded-2xl object-cover sm:h-24 sm:w-36"
              />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-display text-lg font-bold">{listing.title}</h2>
                <p className="mt-1 text-sm text-ink/50">{listing.city}, {listing.country}</p>
                <p className="mt-2 text-sm font-semibold">₹{listing.price.toLocaleString("en-IN")} / night</p>
              </div>
              <div className="flex gap-2">
                <Link to={`/host/edit/${listing._id}`} className="btn-secondary !px-4">
                  <FiEdit2 /> Edit
                </Link>
                <button type="button" onClick={() => remove(listing)} className="btn-secondary !px-4 !text-coral">
                  <FiTrash2 />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Your first listing starts here"
          message="Tell guests what makes your place special, add a few great photos, and set your nightly price."
          action="Add a property"
          to="/host/new"
        />
      )}
    </div>
  );
}

