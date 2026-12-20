import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue'; import Catalog from './Catalog.vue';
import Compare from './Compare.vue';
import './style.css';
createApp(App).use(createPinia()).use(createRouter({
    history: createWebHistory('/discover/'),
    routes: [{ path: '/', component: Catalog },
    { path: '/compare', component: Compare }]
})).mount('#app');
