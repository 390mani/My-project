const ContactMessage = require("../model/ContactMessage");
const NewsletterSubscriber = require("../model/NewsletterSubscriber");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const submitContactMessage = async (req, res) => {
  try {
    const name = req.body?.name?.trim();
    const email = req.body?.email?.trim().toLowerCase();
    const message = req.body?.message?.trim();

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required" });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    const contactMessage = await ContactMessage.create({ name, email, message });

    return res.status(201).json({
      message: "Message received. Our team will contact you soon.",
      contactMessage,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to submit contact message", error: error.message });
  }
};

const subscribeNewsletter = async (req, res) => {
  try {
    const email = req.body?.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    const existingSubscriber = await NewsletterSubscriber.findOne({ email });

    if (existingSubscriber) {
      return res.status(200).json({ message: "This email is already subscribed to the newsletter." });
    }

    const subscriber = await NewsletterSubscriber.create({ email });

    return res.status(201).json({
      message: "Subscribed successfully. You will receive the latest updates.",
      subscriber,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to subscribe right now", error: error.message });
  }
};

module.exports = {
  submitContactMessage,
  subscribeNewsletter,
};
