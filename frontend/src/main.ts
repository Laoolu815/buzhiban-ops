import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import './styles/brand.scss'
import './styles/v3.scss'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
