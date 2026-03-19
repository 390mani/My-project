const router = require("express").Router();
const contactController = require("../controller/contactController");

router.post("/", contactController.submitContactMessage);
router.post("/newsletter", contactController.subscribeNewsletter);

module.exports = router;
