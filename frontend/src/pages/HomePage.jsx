import { useEffect, useMemo, useState } from "react";
import { FiArrowRight, FiCheck, FiMapPin } from "react-icons/fi";
import { Link } from "react-router-dom";
import api from "../services/api";
import useDebounce from "../hooks/useDebounce";
import { categories, demoListings } from "../utils/demoData";
import SearchBar from "../components/SearchBar";
import PropertyCard from "../components/PropertyCard";
import PropertySkeleton from "../components/PropertySkeleton";

const initialFilters = {
  city: "",
  guests: "",
  bedrooms: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

export default function HomePage() {
  const [filters, setFilters] = useState(initialFilters);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All stays");
  const debouncedFilters = useDebounce(filters, 450);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = Object.fromEntries(
      Object.entries(debouncedFilters).filter(([, value]) => value !== ""),
    );

    api
      .get("/listings", { params, signal: controller.signal })
      .then(({ data }) => {
        setListings(data.listings);
        setUsingDemo(false);
      })
      .catch((error) => {
        if (error.name !== "CanceledError") {
          setListings(demoListings);
          setUsingDemo(true);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedFilters]);

  const visibleListings = useMemo(() => {
    if (!usingDemo) return listings;
    return listings
      .filter((listing) => {
        const query = filters.city.toLowerCase();
        const matchesQuery =
          !query ||
          `${listing.title} ${listing.city} ${listing.country}`
            .toLowerCase()
            .includes(query);
        return (
          matchesQuery &&
          (!filters.guests || listing.guests >= Number(filters.guests)) &&
          (!filters.bedrooms || listing.bedrooms >= Number(filters.bedrooms)) &&
          (!filters.minPrice || listing.price >= Number(filters.minPrice)) &&
          (!filters.maxPrice || listing.price <= Number(filters.maxPrice))
        );
      })
      .sort((a, b) => {
        if (filters.sort === "lowest") return a.price - b.price;
        if (filters.sort === "highest") return b.price - a.price;
        if (filters.sort === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [filters, listings, usingDemo]);

  const updateFilters = (changes) =>
    setFilters((current) => ({ ...current, ...changes }));

  return (
    <>
      <section className="relative overflow-hidden bg-[#f1eee6] pb-24 pt-10 md:pb-32 md:pt-16">
        <div className="absolute -right-16 top-12 h-72 w-72 rounded-full bg-[#e6d7bd]/70 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-sage blur-3xl" />
        <div className="container-page relative">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.22em] text-coral">
              Go somewhere worth remembering
            </p>
            <h1 className="font-display text-[clamp(2.8rem,7vw,6.2rem)] font-extrabold leading-[0.96] tracking-[-0.065em]">
              Find your kind
              <br />
              of <span className="italic text-coral">place.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-base leading-7 text-ink/60 md:text-lg">
              Thoughtfully chosen homes, from misty mountain cabins to breezy
              coastal hideaways.
            </p>
          </div>
          <div className="mt-10 md:mt-14">
            <SearchBar filters={filters} onChange={updateFilters} />
          </div>
        </div>
      </section>

      <section className="container-page -mt-8 relative z-10">
        <div className="hide-scrollbar flex gap-2 overflow-x-auto rounded-2xl border border-ink/10 bg-white p-2 shadow-sm">
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold transition ${
                activeCategory === category
                  ? "bg-ink text-white"
                  : "text-ink/55 hover:bg-cream hover:text-ink"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="container-page pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">
              Worth the journey
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.04em] md:text-4xl">
              Places with a point of view
            </h2>
          </div>
          <p className="text-sm text-ink/45">
            {visibleListings.length} stays found
          </p>
        </div>

        <div className="mt-9 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }, (_, index) => (
                <PropertySkeleton key={index} />
              ))
            : visibleListings.map((listing) => (
                <PropertyCard key={listing._id} listing={listing} />
              ))}
        </div>

        {!loading && !visibleListings.length && (
          <div className="rounded-3xl bg-cream py-16 text-center">
            <p className="font-display text-2xl font-bold">No stays match that search.</p>
            <button
              type="button"
              onClick={() => setFilters(initialFilters)}
              className="btn-secondary mt-5"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="container-page mt-28">
        <div className="relative overflow-hidden rounded-[36px] bg-ink px-7 py-12 text-white md:px-14 md:py-16">
          <div className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_top_right,_rgba(236,107,86,.45),_transparent_60%)]" />
          <div className="relative grid items-end gap-10 md:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
                Hosting, made human
              </p>
              <h2 className="mt-4 max-w-xl font-display text-4xl font-extrabold leading-tight tracking-[-0.045em] md:text-5xl">
                A great place deserves great guests.
              </h2>
              <p className="mt-5 max-w-xl leading-7 text-white/60">
                Share what makes your home special. We make listing,
                availability, and bookings refreshingly straightforward.
              </p>
            </div>
            <div className="md:justify-self-end">
              <ul className="mb-6 space-y-3 text-sm text-white/75">
                {["Simple listing tools", "Secure guest bookings", "You stay in control"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10">
                        <FiCheck />
                      </span>
                      {item}
                    </li>
                  ),
                )}
              </ul>
              <Link
                to="/host/new"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-ink hover:bg-cream"
              >
                List your place <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page mt-24 grid gap-6 md:grid-cols-3">
        {[
          ["01", "Choose with confidence", "Clear details, genuine reviews, and no mystery fees at checkout."],
          ["02", "Book in a few taps", "Dates, guests, and your total—everything important stays visible."],
          ["03", "Travel lighter", "Your trips, saved places, and host details live together in one calm space."],
        ].map(([number, title, copy]) => (
          <div key={number} className="border-t border-ink/15 pt-6">
            <span className="text-xs font-bold tracking-[0.2em] text-coral">{number}</span>
            <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
            <p className="mt-3 leading-7 text-ink/55">{copy}</p>
          </div>
        ))}
      </section>
    </>
  );
}
