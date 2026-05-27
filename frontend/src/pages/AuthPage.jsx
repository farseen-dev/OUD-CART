import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { toast } from "react-hot-toast";
import { FiArrowRight } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router";
import * as Yup from "yup";
import { useAuth } from "../contexts/AuthContext";
import { extractAuthErrorMessage } from "../services/api";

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const destination = resolvePostAuthDestination(location.state?.from, user);
  const isRegisterMode = mode === "register";
  const validationSchema = Yup.object({
    name: isRegisterMode
      ? Yup.string().trim().min(2, "Name must be at least 2 characters").required("Full name is required")
      : Yup.string(),
    email: Yup.string().trim().email("Enter a valid email address").required("Email is required"),
    password: isRegisterMode
      ? Yup.string()
          .min(8, "Password must be at least 8 characters")
          .matches(/[A-Z]/, "Include at least one uppercase letter")
          .matches(/[a-z]/, "Include at least one lowercase letter")
          .matches(/[0-9]/, "Include at least one number")
          .required("Password is required")
      : Yup.string().required("Password is required"),
  });

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "" },
    enableReinitialize: false,
    validationSchema,
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);
        let authenticatedUser;

        if (isRegisterMode) {
          authenticatedUser = await register({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
          });
          toast.success("Account created");
        } else {
          authenticatedUser = await login({
            email: values.email.trim(),
            password: values.password,
          });
          toast.success("Welcome back");
        }

        navigate(resolvePostAuthDestination(location.state?.from, authenticatedUser), { replace: true });
      } catch (error) {
        toast.error(extractAuthErrorMessage(error, mode));
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(destination, { replace: true });
    }
  }, [destination, isAuthenticated, navigate]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  return (
    <section className="page-shell py-10 sm:py-14">
      <div className="auth-stage mx-auto grid max-w-4xl overflow-hidden rounded-[32px] border border-[#ad8451]/14 lg:grid-cols-[0.86fr_1.14fr]">
        <div className="auth-story-panel">
          <div className="auth-story-glow" />
          <div className="relative z-10 max-w-sm">
            <p className="eyebrow">Private Access</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,5vw,3.9rem)] leading-[0.94] text-[#fff9f0]">
              {isRegisterMode ? "Create your account." : "Welcome back."}
            </h1>
            <p className="mt-5 text-sm leading-7 text-[#e9dcc8]/74">
              {isRegisterMode
                ? "Save favorites, track orders, and move through checkout faster."
                : "Sign in to reach your saved items, profile, and order history."}
            </p>
            <div className="mt-8 rounded-[22px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#f1d8a8]/72">Demo Access</p>
              <p className="mt-3 text-sm leading-7 text-[#f3e7d3]/84">
                `client@noiroudh.com` / `Client@123`
              </p>
              <p className="text-sm leading-7 text-[#f3e7d3]/84">
                `admin@noiroudh.com` / `Admin@123`
              </p>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#9b7440]">Account Portal</p>
              <h2 className="mt-2 font-display text-3xl text-[#1a140f]">{isRegisterMode ? "Create account" : "Sign in"}</h2>
            </div>
            <div className="auth-mode-switch">
              <button type="button" className={mode === "login" ? "auth-mode-button auth-mode-button-active" : "auth-mode-button"} onClick={() => setMode("login")}>
                Login
              </button>
              <button
                type="button"
                className={mode === "register" ? "auth-mode-button auth-mode-button-active" : "auth-mode-button"}
                onClick={() => setMode("register")}
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-[26px] border border-[#d9c5aa]/48 bg-[linear-gradient(180deg,rgba(255,255,255,0.8),rgba(249,242,232,0.96))] p-5 shadow-[0_18px_45px_rgba(82,52,18,0.07)] sm:p-6">
            <form className="grid gap-4" onSubmit={formik.handleSubmit}>
              {isRegisterMode ? (
                <label className="grid gap-2">
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#7f6240]">Full name</span>
                  <input
                    className={`auth-input ${formik.touched.name && formik.errors.name ? "auth-input-error" : ""}`}
                    placeholder="Your full name"
                    name="name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    aria-invalid={Boolean(formik.touched.name && formik.errors.name)}
                  />
                  {formik.touched.name && formik.errors.name ? <span className="auth-error-text">{formik.errors.name}</span> : null}
                </label>
              ) : null}
              <label className="grid gap-2">
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#7f6240]">Email</span>
                <input
                  className={`auth-input ${formik.touched.email && formik.errors.email ? "auth-input-error" : ""}`}
                  placeholder="you@example.com"
                  type="email"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  aria-invalid={Boolean(formik.touched.email && formik.errors.email)}
                />
                {formik.touched.email && formik.errors.email ? <span className="auth-error-text">{formik.errors.email}</span> : null}
              </label>
              <label className="grid gap-2">
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#7f6240]">Password</span>
                <input
                  type="password"
                  className={`auth-input ${formik.touched.password && formik.errors.password ? "auth-input-error" : ""}`}
                  placeholder={isRegisterMode ? "Create a password" : "Enter your password"}
                  name="password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  aria-invalid={Boolean(formik.touched.password && formik.errors.password)}
                />
                {formik.touched.password && formik.errors.password ? <span className="auth-error-text">{formik.errors.password}</span> : null}
              </label>
              <button type="submit" className="auth-submit-button" disabled={isSubmitting}>
                {isSubmitting ? "Please wait..." : isRegisterMode ? "Create Account" : "Continue"}
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#d4b991]/34 pt-4 text-sm text-[#6a5339]">
              <p>{isRegisterMode ? "Already have an account?" : "New here?"}</p>
              <button
                type="button"
                onClick={() => setMode(isRegisterMode ? "login" : "register")}
                className="inline-flex items-center gap-2 font-medium text-[#8a6528] transition duration-300 hover:text-[#5a3f14]"
              >
                {isRegisterMode ? "Switch to login" : "Create an account"}
                <FiArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
