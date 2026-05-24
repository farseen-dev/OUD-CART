const mongoose = require("mongoose");

const heroSlideSchema = new mongoose.Schema(
  {
    image: { type: String, trim: true, default: "" },
    eyebrow: { type: String, trim: true, default: "" },
    title: { type: String, trim: true, default: "" },
    subtitle: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const storefrontSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    homeConfig: {
      heroTitle: { type: String, trim: true, default: "" },
      heroSubtitle: { type: String, trim: true, default: "" },
      heroVideoUrl: { type: String, trim: true, default: "" },
      heroPosterUrl: { type: String, trim: true, default: "" },
      heroSlides: { type: [heroSlideSchema], default: [] },
      featuredSlugs: { type: [String], default: [] },
      legacySectionImage: { type: String, trim: true, default: "" },
      originalCollectionImage: { type: String, trim: true, default: "" },
      inspiredCollectionImage: { type: String, trim: true, default: "" },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Storefront", storefrontSchema);
