import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import { extractErrorMessage } from "../services/api";

function resolvePostAuthDestination(from, authenticatedUser) {
  const isAuthPage = !from || from === "/auth" || from === "/login" || from === "/register";
  const isAdminPath = typeof from === "string" && from.startsWith("/admin");

  if (authenticatedUser?.role === "admin") {
    return isAdminPath ? from : "/admin";
  }

  if (isAuthPage || isAdminPath) {
    return "/";
  }

  return from;
}

export function AuthPage({ initialMode = "login" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, isAuthenticated, user } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const destination = resolvePostAuthDestination(location.state?.from, user);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true });
    }
  }, [destination, isAuthenticated, navigate]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      let authenticatedUser;

      if (mode === "register") {
        authenticatedUser = await register(form);
        toast.success("Account created");
      } else {
        authenticatedUser = await login({ email: form.email, password: form.password });
        toast.success("Welcome back");
      }

      navigate(resolvePostAuthDestination(location.state?.from, authenticatedUser), { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error, "Unable to continue"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-shell py-14">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Authentication</p>
          <h1 className="section-title">Private access to your profile and order archive.</h1>
          <p className="mt-5 text-sm leading-7 text-white/65">
            Demo access: `client@noiroudh.com` / `Client@123` or `admin@noiroudh.com` / `Admin@123`
          </p>
        </div>
        <div className="glass-panel rounded-[30px] p-7">
          <div className="mb-6 flex gap-3">
            <button type="button" className={mode === "login" ? "gold-button" : "ghost-button"} onClick={() => setMode("login")}>
              Login
            </button>
            <button type="button" className={mode === "register" ? "gold-button" : "ghost-button"} onClick={() => setMode("register")}>
              Register
            </button>
          </div>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            {mode === "register" ? (
              <input
                className="rounded-[18px] border border-white/10 bg-black/35 px-5 py-4"
                placeholder="Full name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            ) : null}
            <input
              className="rounded-[18px] border border-white/10 bg-black/35 px-5 py-4"
              placeholder="Email address"
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              required
            />
            <input
              type="password"
              className="rounded-[18px] border border-white/10 bg-black/35 px-5 py-4"
              placeholder="Password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
            />
            <button type="submit" className="gold-button justify-self-start">
              {isSubmitting ? "Please wait..." : mode === "register" ? "Create Account" : "Continue"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
