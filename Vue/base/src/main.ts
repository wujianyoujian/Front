import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import {usePaypal} from './utils/usePaypal.ts'

await usePaypal()

createApp(App).use(router).mount('#app')
