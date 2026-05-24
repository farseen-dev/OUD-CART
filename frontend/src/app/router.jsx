import { createBrowserRouter } from "react-router";
import { App } from "../App";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("../pages/HomePage")).HomePage,
        }),
      },
      {
        path: "shop",
        lazy: async () => ({
          Component: (await import("../pages/ShopPage")).ShopPage,
        }),
      },
      {
        path: "categories",
        lazy: async () => ({
          Component: (await import("../pages/CategoriesPage")).CategoriesPage,
        }),
      },
      {
        path: "perfume/:slug",
        lazy: async () => ({
          Component: (await import("../pages/ProductDetailsPage")).ProductDetailsPage,
        }),
      },
      {
        path: "product/:slug",
        lazy: async () => ({
          Component: (await import("../pages/ProductDetailsPage")).ProductDetailsPage,
        }),
      },
      {
        path: "shop/:slug",
        lazy: async () => ({
          Component: (await import("../pages/ProductDetailsPage")).ProductDetailsPage,
        }),
      },
      {
        path: "about",
        lazy: async () => ({
          Component: (await import("../pages/AboutPage")).AboutPage,
        }),
      },
      {
        path: "contact",
        lazy: async () => ({
          Component: (await import("../pages/ContactPage")).ContactPage,
        }),
      },
      {
        path: "cart",
        lazy: async () => ({
          Component: (await import("../pages/CartPage")).CartPage,
        }),
      },
      {
        path: "wishlist",
        lazy: async () => ({
          Component: (await import("../pages/WishlistPage")).WishlistPage,
        }),
      },
      {
        path: "checkout",
        lazy: async () => ({
          Component: (await import("../pages/CheckoutPage")).CheckoutPage,
        }),
      },
      {
        path: "auth",
        lazy: async () => ({
          Component: (await import("../pages/AuthPage")).AuthPage,
        }),
      },
      {
        path: "login",
        lazy: async () => ({
          Component: (await import("../pages/LoginPage")).LoginPage,
        }),
      },
      {
        path: "register",
        lazy: async () => ({
          Component: (await import("../pages/RegisterPage")).RegisterPage,
        }),
      },
      {
        path: "forgot-password",
        lazy: async () => ({
          Component: (await import("../pages/ForgotPasswordPage")).ForgotPasswordPage,
        }),
      },
      {
        path: "verify-email",
        lazy: async () => ({
          Component: (await import("../pages/VerifyEmailPage")).VerifyEmailPage,
        }),
      },
      {
        path: "profile",
        lazy: async () => ({
          Component: (await import("../pages/ProfilePage")).ProfilePage,
        }),
      },
      {
        path: "orders",
        lazy: async () => ({
          Component: (await import("../pages/OrdersPage")).OrdersPage,
        }),
      },
      {
        path: "settings",
        lazy: async () => ({
          Component: (await import("../pages/SettingsPage")).SettingsPage,
        }),
      },
      {
        path: "admin",
        lazy: async () => ({
          Component: (await import("../admin/pages/AdminDashboardPage")).AdminDashboardPage,
        }),
      },
      {
        path: "admin/products/new",
        lazy: async () => ({
          Component: (await import("../admin/pages/AdminCreateProductPage")).AdminCreateProductPage,
        }),
      },
      {
        path: "admin/products/:id/edit",
        lazy: async () => ({
          Component: (await import("../admin/pages/AdminCreateProductPage")).AdminCreateProductPage,
        }),
      },
      {
        path: "order-success",
        lazy: async () => ({
          Component: (await import("../pages/OrderSuccessPage")).OrderSuccessPage,
        }),
      },
      {
        path: "*",
        lazy: async () => ({
          Component: (await import("../pages/NotFoundPage")).NotFoundPage,
        }),
      },
    ],
  },
]);
