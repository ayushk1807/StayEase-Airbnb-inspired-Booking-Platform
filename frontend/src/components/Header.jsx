import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiHeart, FiMenu, FiPlus, FiUser, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Header({ transparent = false }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const signOut = async () => {
    await logout();
    setOpen(false);
    navigate("/");
    toast.success("See you next time");
  };

  return (
    <header
      className={`relative z-40 w-full border-b ${
        transparent
          ? "border-transparent bg-[#f1eee6]"
          : "border-ink/10 bg-[#fcfbf8]/95 backdrop-blur"
      }`}
    >
      <div className="container-page flex h-[76px] items-center justify-between">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 rotate-3 place-items-center rounded-[12px] bg-coral text-lg font-bold text-white transition group-hover:-rotate-3">
            S
          </span>
          <span className="font-display text-xl font-extrabold tracking-[-0.04em]">
            StayEase
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm font-semibold transition hover:text-coral ${
                isActive ? "text-ink" : "text-ink/60"
              }`
            }
          >
            Explore
          </NavLink>
          {user && (
            <>
              <NavLink
                to="/wishlist"
                className="text-sm font-semibold text-ink/60 transition hover:text-coral"
              >
                Wishlists
              </NavLink>
              <NavLink
                to="/bookings"
                className="text-sm font-semibold text-ink/60 transition hover:text-coral"
              >
                Trips
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to={user ? "/host/new" : "/login"}
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-white/70 sm:flex"
          >
            <FiPlus />
            List your place
          </Link>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white px-2.5 shadow-sm transition hover:shadow-md"
              aria-label="Open account menu"
              aria-expanded={open}
            >
              {open ? <FiX size={18} /> : <FiMenu size={18} />}
              {user?.avatar?.url ? (
                <img
                  src={user.avatar.url}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-xs font-bold text-white">
                  {user?.name?.[0]?.toUpperCase() || <FiUser />}
                </span>
              )}
            </button>

            {open && (
              <div className="absolute right-0 top-14 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-white py-2 shadow-card">
                {user ? (
                  <>
                    <div className="border-b border-ink/10 px-4 py-3">
                      <p className="font-semibold">{user.name}</p>
                      <p className="truncate text-sm text-ink/50">{user.email}</p>
                    </div>
                    <MenuLink to="/profile" onClick={() => setOpen(false)}>
                      <FiUser /> Profile
                    </MenuLink>
                    <MenuLink to="/wishlist" onClick={() => setOpen(false)}>
                      <FiHeart /> Wishlists
                    </MenuLink>
                    <MenuLink to="/host" onClick={() => setOpen(false)}>
                      <FiPlus /> Hosting dashboard
                    </MenuLink>
                    <button
                      type="button"
                      onClick={signOut}
                      className="w-full px-4 py-3 text-left text-sm font-semibold text-coral hover:bg-cream"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <MenuLink to="/login" onClick={() => setOpen(false)}>
                      Log in
                    </MenuLink>
                    <MenuLink to="/register" onClick={() => setOpen(false)}>
                      Create an account
                    </MenuLink>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuLink({ to, onClick, children }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-cream"
    >
      {children}
    </Link>
  );
}

