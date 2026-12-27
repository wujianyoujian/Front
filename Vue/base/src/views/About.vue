<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { onMounted, onUnmounted, ref } from 'vue';
import { usePaypal } from '../utils/usePaypal.js'

const paypalContainer = ref<HTMLDivElement | null>(null);

let buttons= null;

const route = useRoute()
const router = useRouter()

onMounted(async () => {
  const paypal = await usePaypal()
  if (!paypal) return
  // 2. 配置并保存按钮引用
  buttons = paypal?.Buttons({
    createOrder(data, actions) {
      return actions.order.create({
        purchase_units: [{ amount: { value: '10.00' } }],
      })
    },
    onApprove(data, actions) {
      return actions.order.capture().then((details) => {
        console.log('付款成功', details.payer)
      })
    },
    onClick() {
      console.log('点击了')
    },
    onCancel(e) {
      console.log(e)
    },
    onError(error){
      console.log(error)
    }
  })
  // 3. 渲染到 ref 指向的那个 div
  await buttons.render(paypalContainer.value!)
})

onUnmounted(() => {
  buttons?.close()   // 4. 组件销毁时，关闭按钮
})

// 编程式导航：返回上一页
function goBack() {
  router.back()
}
</script>

<template>
  <div class="about">
    <h2>关于 About</h2>
    <p>这是 /about 路由对应的页面</p>
    <p>当前路径：{{ route.path }}</p>
    <router-link to="/">跳转到首页</router-link>
    <button @click="goBack">返回上一页</button>
    <div ref="paypalContainer"></div>
  </div>
</template>

<style scoped>
.about {
  padding: 16px;
}
</style>
