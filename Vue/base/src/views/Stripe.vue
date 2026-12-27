<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useStripe } from '../utils/useStripe';
import type { Stripe, StripeCheckoutElementsSdk, StripePaymentElement } from '@stripe/stripe-js';

const paymentElementContainer = ref<HTMLDivElement | null>(null);
const message = ref('');
const loading = ref(false);
const completed = ref(false); // 3DS 跳回来后置 true，隐藏表单只显示结果
const email = ref('');

let stripe: Stripe | null = null;
let checkout: StripeCheckoutElementsSdk | null = null;
let paymentElement: StripePaymentElement | null = null;

onMounted(async () => {
  stripe = await useStripe();
  if (!stripe) {
    message.value = 'Stripe.js 加载失败，请检查 VITE_STRIPE_PUBLISHABLE_KEY';
    return;
  }

  // 3DS 挑战后跳回来：URL 会带 payment_intent_client_secret / redirect_status
  const params = new URLSearchParams(window.location.search);
  const clientSecret = params.get('payment_intent_client_secret');
  const redirectStatus = params.get('redirect_status');
  if (clientSecret || redirectStatus) {
    await handleRedirectReturn(clientSecret, redirectStatus);
    return; // 不再新建 Session
  }

  await setupCheckout();
});

onUnmounted(() => {
  paymentElement?.unmount();
});

async function setupCheckout() {
  if (!stripe) return;
  const res = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 1000, currency: 'usd', name: '测试商品' }),
  });
  const { clientSecret } = await res.json();

  // 用 Checkout Session 的 clientSecret 初始化 Checkout Elements SDK
  checkout = stripe.initCheckoutElementsSdk({ clientSecret });
  paymentElement = checkout.createPaymentElement();
  paymentElement.mount(paymentElementContainer.value!);
}

// 3DS 挑战完成后跳回这里，用 clientSecret 查最终状态
async function handleRedirectReturn(clientSecret: string | null, redirectStatus: string | null) {
  completed.value = true;
  if (clientSecret && stripe) {
    const { paymentIntent } = await stripe.retrievePaymentIntent(clientSecret);
    if (paymentIntent?.status === 'succeeded') {
      message.value = '✅ 支付成功';
    } else {
      message.value = `❌ 支付未完成（${paymentIntent?.status ?? redirectStatus ?? 'unknown'}）`;
    }
  } else if (redirectStatus === 'succeeded') {
    message.value = '✅ 支付成功';
  } else {
    message.value = `❌ 支付未完成（${redirectStatus ?? 'unknown'}）`;
  }
  // 清掉 URL 参数，避免刷新重复处理
  window.history.replaceState({}, '', window.location.pathname);
}

async function handleSubmit() {
  if (!checkout) return;
  loading.value = true;
  message.value = '';

  try {
    // ① loadActions 拿到 actions
    const result = await checkout.loadActions();
    if (result.type === 'error') {
      message.value = result.error.message ?? '支付失败';
      return;
    }

    // ② actions.confirm 确认支付（有 3DS 才跳转，否则就地完成）
    const confirmResult = await result.actions.confirm({
      redirect: 'if_required',
      email: email.value,
    });

    if (confirmResult.type === 'success') {
      message.value = '✅ 支付成功';
    } else {
      message.value = confirmResult.error.message ?? '支付失败';
    }
  } catch (err) {
    // confirm/loadActions 出错时可能直接 reject（抛异常），而不是返回 error 结果，
    // 不 catch 的话 loading 会一直卡在 true
    message.value = err instanceof Error ? err.message : '支付失败';
  } finally {
    loading.value = false;
  }
}

async function handleCheckout() {
  // 跳转 Stripe 托管收银台（hosted_page）
  const res = await fetch('/api/create-hosted-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 1000, currency: 'usd', name: '测试商品' }),
  });
  const { url } = await res.json();
  if (url) window.location.href = url;
}
</script>

<template>
  <div class="stripe">
    <h2>Stripe 支付演示（Checkout Sessions + Payment Element）</h2>

    <template v-if="!completed">
      <!-- Payment Element：内嵌在你页面里的支付表单 -->
      <form @submit.prevent="handleSubmit">
        <input v-model="email" type="email" placeholder="邮箱（收据会发到这里）" required />
        <div ref="paymentElementContainer"></div>
        <button type="submit" :disabled="loading">
          {{ loading ? '处理中...' : '支付 $10.00' }}
        </button>
      </form>

      <hr />

      <!-- Checkout：跳转 Stripe 托管收银台 -->
      <button @click="handleCheckout">跳转 Stripe Checkout 支付</button>
    </template>

    <p v-if="message" class="message">{{ message }}</p>
  </div>
</template>

<style scoped>
.stripe {
  max-width: 420px;
  margin: 0 auto;
  padding: 16px;
}
input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 12px;
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}
button {
  margin-top: 12px;
  padding: 10px 16px;
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.message {
  margin-top: 12px;
  color: #42b883;
}
hr {
  margin: 24px 0;
  border: none;
  border-top: 1px solid #ddd;
}
</style>
