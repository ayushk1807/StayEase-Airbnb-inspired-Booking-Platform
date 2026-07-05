import { useEffect, useState } from "react";
import { FiSearch, FiSliders } from "react-icons/fi";

export default function SearchBar({ filters, onChange, compact = false }) {
  const [localCity, setLocalCity] = useState(filters.city || "");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => setLocalCity(filters.city || ""), [filters.city]);

  const submit = (event) => {
    event.preventDefault();
    onChange({ city: localCity });
  };

  return (
    <div className={compact ? "" : "relative z-10 mx-auto max-w-5xl"}>
      <form
        onSubmit={submit}
        className="flex flex-col gap-2 rounded-[26px] border border-ink/10 bg-white p-2 shadow-card md:flex-row md:rounded-full"
      >
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-full px-4 py-2">
          <FiSearch className="shrink-0 text-ink/45" size={20} />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-[0.15em] text-ink/45">
              Where
            </span>
            <input
              value={localCity}
              onChange={(event) => setLocalCity(event.target.value)}
              className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink/40"
              placeholder="Search a city or place"
            />
          </span>
        </label>

        <div className="hidden h-8 w-px self-center bg-ink/10 md:block" />

        <label className="flex min-w-[140px] items-center rounded-full px-4 py-2">
          <span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.15em] text-ink/45">
              Guests
            </span>
            <select
              value={filters.guests}
              onChange={(event) => onChange({ guests: event.target.value })}
              className="bg-transparent text-sm font-medium outline-none"
            >
              <option value="">Any number</option>
              {[1, 2, 3, 4, 5, 6, 8].map((number) => (
                <option key={number} value={number}>{number}+ guests</option>
              ))}
            </select>
          </span>
        </label>

        <button
          type="button"
          onClick={() => setShowFilters((value) => !value)}
          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold hover:bg-cream"
        >
          <FiSliders /> Filters
        </button>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-coral px-7 py-3 font-bold text-white transition hover:bg-[#db5c49]"
        >
          <FiSearch /> Search
        </button>
      </form>

      {showFilters && (
        <div className="mt-3 grid gap-5 rounded-3xl border border-ink/10 bg-white p-6 shadow-card sm:grid-cols-2 lg:grid-cols-4">
          <FilterField label="Minimum price">
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(event) => onChange({ minPrice: event.target.value })}
              className="field py-2.5"
              placeholder="₹0"
            />
          </FilterField>
          <FilterField label="Maximum price">
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(event) => onChange({ maxPrice: event.target.value })}
              className="field py-2.5"
              placeholder="Any"
            />
          </FilterField>
          <FilterField label="Bedrooms">
            <select
              value={filters.bedrooms}
              onChange={(event) => onChange({ bedrooms: event.target.value })}
              className="field py-2.5"
            >
              <option value="">Any</option>
              {[1, 2, 3, 4, 5].map((number) => (
                <option key={number} value={number}>{number}+</option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Sort by">
            <select
              value={filters.sort}
              onChange={(event) => onChange({ sort: event.target.value })}
              className="field py-2.5"
            >
              <option value="newest">Newest</option>
              <option value="lowest">Lowest price</option>
              <option value="highest">Highest price</option>
              <option value="rating">Top rated</option>
            </select>
          </FilterField>
        </div>
      )}
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <label>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

