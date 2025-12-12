import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import './assets/style.css'

const app = createApp(App)

store.dispatch('initializeApp').finally(() => {
  app.use(store)
  app.use(router)
  app.mount('#app')
})
