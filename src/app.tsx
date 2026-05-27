import { useEffect } from 'react';
import { useNavigate, useLocation } from 'umi';

export function onRouteChange({ location }: any) {
  const currentPath = location.pathname;
  const user = localStorage.getItem('user');

  // Nếu chưa đăng nhập và cố gắng vào trang bảo vệ, redirect tới auth
  if (!user && currentPath !== '/auth') {
    window.location.href = '/#/auth';
  }

  // Nếu đã đăng nhập và ở trang auth, redirect tới home
  if (user && currentPath === '/auth') {
    try {
      const userData = JSON.parse(user);
      const targetPath = userData.role === 'admin' ? '/admin' : '/candidate';
      window.location.href = `/#${targetPath}`;
    } catch (e) {
      console.error('Error parsing user data');
    }
  }
}
