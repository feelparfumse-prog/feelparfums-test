require("dotenv").config();
const express = require("express");
const path = require("path");
const checkoutApi = require("./api");

const app = express();
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/create-checkout-session", checkoutApi);
app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Feel Parfums running at http://localhost:${port}`));
