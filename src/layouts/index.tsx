import React, { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'umi';

type AccountRole = 'student' | 'admin';

type StoredUser = {
  username: string;
  role: AccountRole;
};

function getCurrentUser(): StoredUser | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = localStorage.getItem('user');
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

const Layout: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', ...style }}>{children}</div>
);

const Header: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: '#001529',
      padding: '0 24px',
      color: 'white',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Content: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <main style={{ flex: 1, ...style }}>{children}</main>
);

const Footer: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <footer style={{ padding: '24px 50px', textAlign: 'center', ...style }}>{children}</footer>
);

export default function GlobalLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();

    if (location.pathname.startsWith('/candidate') && user?.role !== 'student') {
      navigate('/auth');
      return;
    }

    if (location.pathname.startsWith('/admin') && user?.role !== 'admin') {
      navigate('/auth');
    }
  }, [location.pathname, navigate]);

  const user = getCurrentUser();
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/auth');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
          <Link to="/" style={{ color: 'white' }}>
            Tuyển Sinh ĐH
          </Link>
        </div>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
          <Link to="/" style={{ color: location.pathname === '/' ? '#40a9ff' : 'white' }}>
            Trang chủ
          </Link>
          {isStudent && (
            <Link to="/candidate" style={{ color: location.pathname.startsWith('/candidate') ? '#40a9ff' : 'white' }}>
              Dành cho Thí sinh
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" style={{ color: location.pathname.startsWith('/admin') ? '#40a9ff' : 'white' }}>
              Quản trị viên
            </Link>
          )}
          {!user && (
            <Link to="/auth" style={{ color: location.pathname === '/auth' ? '#40a9ff' : 'white' }}>
              Đăng nhập
            </Link>
          )}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <>
              <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>
                {user.username} · {isAdmin ? 'Quản trị viên' : 'Sinh viên'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  border: '1px solid rgba(255,255,255,0.35)',
                  background: 'transparent',
                  color: 'white',
                  borderRadius: 6,
                  padding: '8px 14px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Đăng xuất
              </button>
            </>
          ) : null}
        </div>
      </Header>

      <Content style={{ padding: '24px 50px', background: '#f5f5f5' }}>
        <div style={{ background: '#fff', padding: 24, minHeight: 400, borderRadius: 8 }}>
          <Outlet />
        </div>
      </Content>

      <Footer style={{ textAlign: 'center' }}>Hệ thống Quản lý Tuyển sinh Trực tuyến ©2024</Footer>
    </Layout>
  );
}
