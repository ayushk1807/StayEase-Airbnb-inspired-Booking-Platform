import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);

  useEffect(() => {
    if (!user) {
      setListings([]);
      return;
    }
    api
      .get("/wishlist")
      .then(({ data }) => setListings(data.listings))
      .catch(() => setListings([]));
  }, [user]);

  const value = useMemo(
    () => ({
      listings,
      ids: new Set(listings.map((listing) => listing._id)),
      async toggle(listing) {
        if (!user) {
          toast.error("Sign in to save places");
          return false;
        }
        const previous = listings;
        const saved = listings.some((item) => item._id === listing._id);
        setListings(
          saved
            ? listings.filter((item) => item._id !== listing._id)
            : [...listings, listing],
        );
        try {
          await api.put(`/wishlist/${listing._id}`);
          toast.success(saved ? "Removed from wishlist" : "Saved to wishlist");
          return true;
        } catch (error) {
          setListings(previous);
          toast.error(error.message);
          return false;
        }
      },
    }),
    [listings, user],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);

