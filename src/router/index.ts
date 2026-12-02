import { createRouter, createWebHashHistory } from 'vue-router'
import Overview from '../views/Overview.vue'
import DayView from '../views/DayView.vue'
import CatalogView from '../views/CatalogView.vue'
import CreateTripView from '../views/CreateTripView.vue'
import MapView from '../views/MapView.vue'
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Overview },
    { path: '/day/:id', component: DayView },
    { path: '/catalog/:kind/:region', component: CatalogView },
    { path: '/create', component: CreateTripView },
    { path: '/map', component: MapView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
