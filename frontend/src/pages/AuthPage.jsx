import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiArrowRight, FiEye, FiEyeOff, FiShield } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register: createAccount } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  if (user) return <Navigate to="/" replace />;

  const submit = async (values) => {
    try {
      if (isRegister) await createAccount(values);
      else await login(values);
      toast.success(isRegister ? "Welcome to StayEase" : "Welcome back");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="container-page grid min-h-[720px] py-8 lg:grid-cols-2 lg:gap-16">
      <div className="relative hidden overflow-hidden rounded-[34px] bg-ink lg:block">
        <img
          src="https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&w=1300&q=85"
          alt="Peaceful holiday home"
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
        <div className="absolute bottom-0 p-12 text-white">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">A better way to stay</p>
          <blockquote className="mt-5 max-w-lg font-display text-4xl font-extrabold leading-tight tracking-[-0.04em]">
            “The best trips begin with a place that feels right.”
          </blockquote>
        </div>
      </div>

      <div className="flex items-center justify-center py-10">
        <div className="w-full max-w-md">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage text-xl"><FiShield /></span>
          <h1 className="mt-7 font-display text-4xl font-extrabold tracking-[-0.045em]">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-3 text-ink/55">
            {isRegister
              ? "Save favourite places, book stays, or share a home."
              : "Your saved places and next adventures are waiting."}
          </p>

          <form onSubmit={handleSubmit(submit)} className="mt-9 space-y-5">
            {isRegister && (
              <Field label="Full name" error={errors.name?.message}>
                <input
                  className="field"
                  placeholder="Your name"
                  {...register("name", { required: "Please enter your name" })}
                />
              </Field>
            )}
            <Field label="Email address" error={errors.email?.message}>
              <input
                type="email"
                className="field"
                placeholder="you@example.com"
                {...register("email", {
                  required: "Please enter your email",
                  pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
                })}
              />
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="field pr-12"
                  placeholder="At least 6 characters"
                  {...register("password", {
                    required: "Please enter your password",
                    minLength: { value: 6, message: "Use at least 6 characters" },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/40"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </Field>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3.5">
              {isSubmitting
                ? "One moment…"
                : isRegister
                  ? "Create account"
                  : "Log in"}
              {!isSubmitting && <FiArrowRight />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-ink/55">
            {isRegister ? "Already have an account?" : "New to StayEase?"}{" "}
            <Link
              to={isRegister ? "/login" : "/register"}
              className="font-bold text-ink underline decoration-coral decoration-2 underline-offset-4"
            >
              {isRegister ? "Log in" : "Create one"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-coral">{error}</span>}
    </label>
  );
}

