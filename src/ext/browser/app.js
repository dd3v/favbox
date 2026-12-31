import { createApp } from 'vue';
import Notifications from 'notiwind';
import FloatingVue from 'floating-vue';
import router from './router';
import AppLayout from './layouts/AppLayout.vue';
import 'floating-vue/dist/style.css';
import '@zanmato/vue3-treeselect/dist/vue3-treeselect.min.css';
import '@fontsource/sn-pro';
import '@fontsource/sn-pro/500';
import '@fontsource/sn-pro/600';
import '@vuepic/vue-datepicker/dist/main.css';
import '@/assets/app.css';

const app = createApp(AppLayout)
  .use(router)
  .use(Notifications)
  .use(FloatingVue);

app.mount('#app');
