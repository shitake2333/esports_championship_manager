import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        name: 'Home',
        component: () => import('../views/Home.vue'),
        meta: { requiresAuth: false },
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/auth/LoginPage.vue'),
        meta: { requiresAuth: false },
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/auth/RegisterPage.vue'),
        meta: { requiresAuth: false },
    },
    {
        path: '/profile',
        name: 'Profile',
        component: () => import('../views/user/ProfilePage.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/leagues',
        name: 'LeagueList',
        component: () => import('../views/championship/LeagueList.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/leagues/:id',
        name: 'LeagueDetail',
        component: () => import('../views/championship/LeagueDetail.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/tournaments/:id',
        name: 'TournamentDetail',
        component: () => import('../views/championship/TournamentDetail.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/matches/:id',
        name: 'MatchDetail',
        component: () => import('../views/championship/MatchDetail.vue'),
        meta: { requiresAuth: true },
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

// Navigation guard
router.beforeEach((to, _from, next) => {
    const authStore = useAuthStore();
    const requiresAuth = to.meta.requiresAuth;

    if (requiresAuth && !authStore.isAuthenticated) {
        // Redirect to login if authentication is required but user is not logged in
        next({ name: 'Login', query: { redirect: to.fullPath } });
    } else if ((to.name === 'Login' || to.name === 'Register') && authStore.isAuthenticated) {
        // Redirect to home if user is already logged in and tries to access login/register
        next({ name: 'Home' });
    } else {
        next();
    }
});

export default router;
