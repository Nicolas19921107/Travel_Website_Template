import { createRouter,createWebHashHistory } from 'vue-router'
import Overview from '../views/Overview.vue'
import DayView from '../views/DayView.vue'
import CatalogView from '../views/CatalogView.vue'
import ToolsView from '../views/ToolsView.vue'
export const router=createRouter({history:createWebHashHistory(),routes:[{path:'/',component:Overview},{path:'/day/:id',component:DayView},{path:'/catalog/:kind/:region',component:CatalogView},{path:'/tools/:section',component:ToolsView},{path:'/:pathMatch(.*)*',redirect:'/'}],scrollBehavior:()=>({top:0})})
