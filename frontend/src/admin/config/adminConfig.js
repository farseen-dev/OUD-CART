import { FiBox, FiEdit3, FiGrid, FiImage, FiPackage, FiTag, FiUsers } from "react-icons/fi";

export const orderStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
export const refundStatuses = ["none", "requested", "approved", "refunded", "rejected"];
export const LOW_STOCK_THRESHOLD = 3;
export const HERO_IMAGE_DIMENSIONS = "1920 x 1080 px";
export const NEWSLETTER_IMAGE_DIMENSIONS = "1600 x 900 px";
export const CATEGORY_IMAGE_DIMENSIONS = "1200 x 1400 px";

export const adminTabs = [
  { id: "overview", label: "Overview", icon: FiGrid },
  { id: "categories", label: "Categories", icon: FiTag },
  { id: "products", label: "Products", icon: FiBox },
  { id: "users", label: "Users", icon: FiUsers },
  { id: "orders", label: "Orders", icon: FiPackage },
  { id: "reviews", label: "Reviews", icon: FiEdit3 },
  { id: "images", label: "Media Atelier", icon: FiImage },
];

export const defaultAdminTab = "overview";

export function isValidAdminTab(value = "") {
  return adminTabs.some((tab) => tab.id === value);
}

export const emptyCategoryForm = {
  name: "",
  description: "",
  image: "",
  productType: "all",
  sortOrder: 0,
  featured: true,
};

export function formatStatusLabel(value = "") {
  return String(value)
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
