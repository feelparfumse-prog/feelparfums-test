import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Stripe from 'stripe';
import pg from 'pg';
import { z } from 'zod';

const { Pool } = pg;
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false });
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
const origin = process.env.FRONTEND_ORIGIN;

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin, credentials: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

// Stripe requires the raw body for signature verification; keep this before express.json().
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) return res.status(503).send('Payments are not configured');
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) { return res.status(400).send(`Webhook signature error: ${err.message}`); }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.order_id;
    if (orderId) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await client.query("UPDATE orders SET status='paid', payment_provider='stripe', payment_reference=$2, updated_at=now() WHERE id=$1 AND status='pending' RETURNING id,user_id,total_cents", [orderId, session.id]);
        if (result.rowCount) {
          const items = await client.query('SELECT product_id, quantity FROM order_items WHERE order_id=$1', [orderId]);
          for (const item of items.rows) {
            if (item.product_id) await client.query('UPDATE products SET stock_qty=GREATEST(0, stock_qty-$2), updated_at=now() WHERE id=$1', [item.product_id, item.quantity]);
          }
          const order = result.rows[0];
          if (order.user_id) {
            const points = Math.floor(order.total_cents / 1000);
            if (points > 0) await client.query('INSERT INTO loyalty_ledger(user_id,order_id,points,reason) VALUES($1,$2,$3,$4)', [order.user_id, order.id, points, 'Purchase reward']);
          }
        }
        await client.query('COMMIT');
      } catch (e) { await client.query('ROLLBACK'); console.error(e); return res.status(500).send('Webhook processing failed'); }
      finally { client.release(); }
    }
  }
  res.json({ received: true });
});

app.use(express.json({ limit: '1mb' }));

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
function setAuthCookie(res, token) {
  res.cookie('fp_session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 86400000, path: '/' });
}
function auth(requiredRole) {
  return (req, res, next) => {
    try {
      const token = req.cookies.fp_session;
      if (!token) return res.status(401).json({ error: 'Authentication required' });
      req.user = jwt.verify(token, process.env.JWT_SECRET);
      if (requiredRole && req.user.role !== requiredRole) return res.status(403).json({ error: 'Forbidden' });
      next();
    } catch { return res.status(401).json({ error: 'Session expired' }); }
  };
}
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);

app.get('/api/health', asyncRoute(async (_req,res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, service: 'feel-parfums-api' });
}));

app.get('/api/products', asyncRoute(async (req,res) => {
  const collection = ['feel','inspired','exclusive'].includes(req.query.collection) ? req.query.collection : null;
  const values = [];
  let where = 'WHERE is_active=true';
  if (collection) { values.push(collection); where += ` AND collection=$${values.length}`; }
  const { rows } = await pool.query(`SELECT id,slug,sku,collection,name_en,name_nl,name_ru,description_en,description_nl,description_ru,volume_ml,price_cents,currency,stock_qty,image_url,is_new FROM products ${where} ORDER BY is_new DESC, created_at DESC`, values);
  res.json({ products: rows });
}));

app.post('/api/auth/register', asyncRoute(async (req,res) => {
  const body = z.object({ email:z.string().email().max(254), password:z.string().min(12).max(128), firstName:z.string().max(80).optional(), lastName:z.string().max(80).optional(), locale:z.enum(['en','nl','ru']).default('en') }).parse(req.body);
  const hash = await bcrypt.hash(body.password, 12);
  const { rows } = await pool.query('INSERT INTO users(email,password_hash,first_name,last_name,preferred_locale) VALUES($1,$2,$3,$4,$5) RETURNING id,email,role,preferred_locale', [body.email.toLowerCase(),hash,body.firstName,body.lastName,body.locale]);
  setAuthCookie(res, signToken(rows[0]));
  res.status(201).json({ user: rows[0] });
}));

app.post('/api/auth/login', asyncRoute(async (req,res) => {
  const body = z.object({ email:z.string().email(), password:z.string().min(1) }).parse(req.body);
  const { rows } = await pool.query('SELECT id,email,password_hash,role,preferred_locale FROM users WHERE email=$1', [body.email.toLowerCase()]);
  if (!rows[0] || !(await bcrypt.compare(body.password, rows[0].password_hash))) return res.status(401).json({ error:'Invalid email or password' });
  const user = rows[0]; setAuthCookie(res, signToken(user));
  res.json({ user: { id:user.id,email:user.email,role:user.role,preferred_locale:user.preferred_locale } });
}));

app.post('/api/auth/logout', (_req,res) => { res.clearCookie('fp_session', { path:'/' }); res.json({ ok:true }); });
app.get('/api/account', auth(), asyncRoute(async (req,res) => {
  const { rows } = await pool.query('SELECT id,email,first_name,last_name,preferred_locale,created_at FROM users WHERE id=$1', [req.user.sub]);
  const points = await pool.query('SELECT COALESCE(SUM(points),0)::int AS balance FROM loyalty_ledger WHERE user_id=$1', [req.user.sub]);
  res.json({ user:rows[0], loyaltyPoints:points.rows[0].balance });
}));
app.get('/api/account/orders', auth(), asyncRoute(async (req,res) => {
  const { rows } = await pool.query('SELECT id,status,total_cents,currency,carrier,tracking_number,tracking_url,created_at FROM orders WHERE user_id=$1 ORDER BY created_at DESC', [req.user.sub]);
  res.json({ orders:rows });
}));

app.post('/api/checkout/stripe', asyncRoute(async (req,res) => {
  if (!stripe) return res.status(503).json({ error:'Stripe is not configured yet' });
  const body = z.object({
    email:z.string().email(),
    locale:z.enum(['en','nl','ru']).default('en'),
    items:z.array(z.object({ productId:z.string().uuid(), quantity:z.number().int().min(1).max(10) })).min(1).max(30),
    shipping:z.object({ name:z.string().min(2), address1:z.string().min(2), address2:z.string().optional(), postcode:z.string().min(2), city:z.string().min(2), country:z.string().length(2) }),
    giftMessage:z.string().max(500).optional()
  }).parse(req.body);

  const ids = body.items.map(i => i.productId);
  const { rows: products } = await pool.query('SELECT * FROM products WHERE id=ANY($1::uuid[]) AND is_active=true', [ids]);
  if (products.length !== ids.length) return res.status(400).json({ error:'One or more products are unavailable' });
  const byId = new Map(products.map(p => [p.id,p]));
  let subtotal = 0;
  for (const item of body.items) {
    const p = byId.get(item.productId);
    if (!p || p.stock_qty < item.quantity) return res.status(409).json({ error:`Insufficient stock for ${p?.name_en || 'item'}` });
    subtotal += p.price_cents * item.quantity;
  }
  // Shipping is intentionally zero only as a temporary configuration; set a real carrier/rate table before launch.
  const shippingCents = 0;
  const client = await pool.connect();
  let order;
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO orders(email,subtotal_cents,shipping_cents,total_cents,locale,shipping_name,shipping_address1,shipping_address2,shipping_postcode,shipping_city,shipping_country,gift_message)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      [body.email,subtotal,shippingCents,subtotal+shippingCents,body.locale,body.shipping.name,body.shipping.address1,body.shipping.address2,body.shipping.postcode,body.shipping.city,body.shipping.country.toUpperCase(),body.giftMessage]
    );
    order = inserted.rows[0];
    for (const item of body.items) {
      const p = byId.get(item.productId);
      await client.query('INSERT INTO order_items(order_id,product_id,product_name,sku,quantity,unit_price_cents,line_total_cents) VALUES($1,$2,$3,$4,$5,$6,$7)', [order.id,p.id,p.name_en,p.sku,item.quantity,p.price_cents,p.price_cents*item.quantity]);
    }
    await client.query('COMMIT');
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }

  try {
    const session = await stripe.checkout.sessions.create({
      mode:'payment',
      line_items: body.items.map(item => { const p=byId.get(item.productId); return { quantity:item.quantity, price_data:{ currency:p.currency.toLowerCase(), unit_amount:p.price_cents, product_data:{ name:`${p.name_en} · ${p.volume_ml} ml` } } }; }),
      customer_email:body.email,
      success_url:`${process.env.STRIPE_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:process.env.STRIPE_CANCEL_URL,
      metadata:{ order_id:order.id }
    });
    await pool.query("UPDATE orders SET payment_provider='stripe', payment_reference=$2 WHERE id=$1", [order.id,session.id]);
    res.json({ checkoutUrl:session.url, orderId:order.id });
  } catch (e) {
    await pool.query("UPDATE orders SET status='cancelled' WHERE id=$1", [order.id]);
    throw e;
  }
}));

app.get('/api/admin/dashboard', auth('admin'), asyncRoute(async (_req,res) => {
  const [orders, stock, revenue] = await Promise.all([
    pool.query('SELECT status,COUNT(*)::int AS count FROM orders GROUP BY status'),
    pool.query('SELECT id,slug,name_en,stock_qty,low_stock_threshold FROM products WHERE is_active=true AND stock_qty<=low_stock_threshold ORDER BY stock_qty'),
    pool.query("SELECT COALESCE(SUM(total_cents),0)::bigint AS paid_revenue_cents FROM orders WHERE status IN ('paid','processing','shipped','delivered')")
  ]);
  res.json({ orders:orders.rows, lowStock:stock.rows, paidRevenueCents:Number(revenue.rows[0].paid_revenue_cents) });
}));

app.post('/api/admin/products', auth('admin'), asyncRoute(async (req,res) => {
  const b = z.object({
    slug:z.string().regex(/^[a-z0-9-]+$/), sku:z.string().max(80).optional(), collection:z.enum(['feel','inspired','exclusive']),
    name_en:z.string().min(2), name_nl:z.string().min(2), name_ru:z.string().min(2),
    description_en:z.string().default(''), description_nl:z.string().default(''), description_ru:z.string().default(''),
    volume_ml:z.number().int().positive(), price_cents:z.number().int().nonnegative(),
    stock_qty:z.number().int().nonnegative(), low_stock_threshold:z.number().int().nonnegative().default(3),
    image_url:z.string().url().optional(), is_active:z.boolean().default(false), is_new:z.boolean().default(false)
  }).parse(req.body);
  const cols=Object.keys(b), vals=Object.values(b);
  const sql=`INSERT INTO products(${cols.join(',')}) VALUES(${vals.map((_,i)=>`$${i+1}`).join(',')}) RETURNING *`;
  const { rows }=await pool.query(sql,vals); res.status(201).json({product:rows[0]});
}));

app.patch('/api/admin/products/:id/stock', auth('admin'), asyncRoute(async (req,res) => {
  const b=z.object({stock_qty:z.number().int().nonnegative()}).parse(req.body);
  const {rows}=await pool.query('UPDATE products SET stock_qty=$2,updated_at=now() WHERE id=$1 RETURNING id,slug,stock_qty,low_stock_threshold',[req.params.id,b.stock_qty]);
  if(!rows[0]) return res.status(404).json({error:'Product not found'});
  res.json({product:rows[0],lowStock:rows[0].stock_qty<=rows[0].low_stock_threshold});
}));

app.get('/api/admin/orders', auth('admin'), asyncRoute(async (_req,res) => {
  const {rows}=await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200');
  res.json({orders:rows});
}));
app.patch('/api/admin/orders/:id/status', auth('admin'), asyncRoute(async (req,res) => {
  const b=z.object({status:z.enum(['processing','shipped','delivered','cancelled','refunded']),carrier:z.string().max(80).optional(),tracking_number:z.string().max(120).optional(),tracking_url:z.string().url().optional()}).parse(req.body);
  const {rows}=await pool.query('UPDATE orders SET status=$2,carrier=$3,tracking_number=$4,tracking_url=$5,updated_at=now() WHERE id=$1 RETURNING *',[req.params.id,b.status,b.carrier,b.tracking_number,b.tracking_url]);
  if(!rows[0]) return res.status(404).json({error:'Order not found'});
  res.json({order:rows[0]});
}));

app.use((err,_req,res,_next) => {
  if (err instanceof z.ZodError) return res.status(400).json({ error:'Invalid input', details:err.issues });
  console.error(err);
  res.status(500).json({ error:'Internal server error' });
});
const port=process.env.PORT || 4242;
app.listen(port,()=>console.log(`Feel Parfums API listening on ${port}`));
