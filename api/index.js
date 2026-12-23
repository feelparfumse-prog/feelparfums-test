const express = require("express");
const Stripe = require("stripe");

const app = express();
app.use(express.json());

const catalog = {
  eclat: { name: "Éclat", price: 8900 },
  velours: { name: "Velours", price: 9500 },
  noir: { name: "Noir Essence", price: 9900 },
  belle: { name: "Belle Âme", price: 9200 }
};

app.post("/", async (req, res) => {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !secret.startsWith("sk_")) {
    return res.status(503).json({ error: "Stripe is not configured. Add STRIPE_SECRET_KEY in Vercel Environment Variables." });
  }
  const items = req.body && req.body.items;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Your basket is empty." });
  }
  const line_items = [];
  for (const item of items) {
    const product = catalog[item.id];
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ error: "Invalid basket item." });
    }
    line_items.push({ quantity, price_data: { currency: "eur", unit_amount: product.price, product_data: { name: product.name, description: "Feel Parfums — demo catalogue item" } } });
  }
  try {
    const base = process.env.BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
    const stripe = new Stripe(secret);
    const session = await stripe.checkout.sessions.create({
      mode: "payment", payment_method_types: ["card", "bancontact"], line_items,
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["BE", "NL", "FR", "DE", "LU"] },
      phone_number_collection: { enabled: true },
      success_url: `${base}/?payment=success`, cancel_url: `${base}/?payment=cancelled`
    });
    return res.json({ url: session.url });
  } catch (error) {
    console.error("Stripe Checkout error:", error.message);
    return res.status(500).json({ error: "Could not start checkout. Check your Stripe configuration." });
  }
});

module.exports = app;
