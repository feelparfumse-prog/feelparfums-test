const Stripe = require("stripe");

const catalog = {
  eclat: { name: "Éclat", price: 8900 },
  velours: { name: "Velours", price: 9500 },
  noir: { name: "Noir Essence", price: 9900 },
  belle: { name: "Belle Âme", price: 9200 }
};

// Address Stripe sends the customer back to after payment.
function baseUrl() {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, "");
  const host = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    : process.env.VERCEL_URL;
  return host ? `https://${host}` : `http://localhost:${process.env.PORT || 3000}`;
}

// Runs as a Vercel Function in production and as an Express route locally (server.js).
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_SECRET_KEY.startsWith("sk_")) {
    return res.status(503).json({ error: "Stripe is not configured. Add your Stripe test secret key to .env (locally) or to Environment Variables (Vercel)." });
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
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
    line_items.push({
      quantity,
      price_data: {
        currency: "eur",
        unit_amount: product.price,
        product_data: { name: product.name, description: "Feel Parfums — demo catalogue item" }
      }
    });
  }
  try {
    const base = baseUrl();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card", "bancontact"],
      line_items,
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["BE", "NL", "FR", "DE", "LU"] },
      phone_number_collection: { enabled: true },
      success_url: `${base}/?payment=success`,
      cancel_url: `${base}/?payment=cancelled`
    });
    res.json({ url: session.url });
  } catch (error) {
    console.error("Stripe Checkout error:", error.message);
    res.status(500).json({ error: "Could not start checkout. Check your Stripe configuration." });
  }
};
