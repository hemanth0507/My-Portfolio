import { useEffect, useState } from 'react';
import { AdminPage } from './pages/AdminPage';
import { PublicPortfolio } from './pages/PublicPortfolio';
import type { Theme } from './types';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(window.location.hash === '#admin');
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('portfolio-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const handleHashChange = () => setIsAdmin(window.location.hash === '#admin');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');
  const openAdmin = () => { window.location.hash = 'admin'; };
  const backToSite = () => { window.location.hash = ''; window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return isAdmin
    ? <AdminPage theme={theme} onToggleTheme={toggleTheme} onBack={backToSite} />
    : <PublicPortfolio theme={theme} onToggleTheme={toggleTheme} onOpenAdmin={openAdmin} />;
}
