require("dotenv").config();
const express = require("express");
const path = require("path");
const createCheckoutSession = require("./api/create-checkout-session");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.all("/api/create-checkout-session", createCheckoutSession);

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Feel Parfums running at http://localhost:${port}`));
