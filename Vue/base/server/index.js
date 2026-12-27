import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';

const app = express();
app.use(cors());
app.use(express.json());

// secret key 只能放在后端，绝不能暴露给前端
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
if (!STRIPE_SECRET_KEY) {
  console.error('❌ 缺少 STRIPE_SECRET_KEY，请先复制 server/.env.example 为 server/.env 并填入 sk_test_ 开头的密钥');
  process.exit(1);
}
const stripe = new Stripe(STRIPE_SECRET_KEY);

// 3DS 挑战后跳回的前端地址（elements 模式必填）
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ① Checkout Sessions + Payment Element（ui_mode: elements）—— 返回 clientSecret
//    Stripe 目前推荐的方式：用 Checkout Session 的 clientSecret 初始化 Payment Element
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { amount = 1000, currency = 'usd', name = '测试商品' } = req.body ?? {};
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      ui_mode: 'elements',
      line_items: [
        {
          price_data: {
            currency,
            product_data: { name },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      return_url: `${FRONTEND_URL}/stripe`, // elements 模式必填，3DS 后跳回这里
    });
    res.json({ clientSecret: session.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ② Checkout Sessions（hosted_page）—— 返回托管收银台 url，前端直接跳转
app.post('/api/create-hosted-checkout-session', async (req, res) => {
  try {
    const { amount = 1000, currency = 'usd', name = '测试商品' } = req.body ?? {};
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      ui_mode: 'hosted_page',
      line_items: [
        {
          price_data: {
            currency,
            product_data: { name },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      success_url: `${FRONTEND_URL}/stripe?status=success`,
      cancel_url: `${FRONTEND_URL}/stripe?status=canceled`,
    });
    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Stripe 后端已启动: http://localhost:${PORT}`);
});
