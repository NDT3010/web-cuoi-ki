import { defineConfig } from 'umi';

export default defineConfig({
  routes: [
    { path: '/', component: 'index' },
    { path: '/auth', component: 'auth/index', layout: false },
    { path: '/candidate', component: 'candidate/index' },
    { path: '/admin', component: 'admin/index' },
  ],
  npmClient: 'npm',
  esbuildMinifyIIFE: true,
  history: {
    type: 'hash',
  },
});
