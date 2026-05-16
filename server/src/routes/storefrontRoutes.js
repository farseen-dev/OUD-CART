const express = require("express");
const {
  getHomeConfig,
  submitContact,
  subscribeNewsletter,
} = require("../controllers/storefrontController");

const router = express.Router();

router.get("/home", getHomeConfig);
router.post("/contact", submitContact);
router.post("/newsletter", subscribeNewsletter);

module.exports = router;
