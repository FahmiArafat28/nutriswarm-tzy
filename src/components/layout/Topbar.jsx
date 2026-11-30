import { useLocation } from 'react-router-dom';
import { navItems } from './navItems.js';

export default function Topbar() {
  const { pathname } = useLocation();
  const current = navItems.find((n) => n.to === pathname) || navItems[0];
  return (
    <header className="topbar">
      <h1>{current.title}</h1>
      <div className="topbar-info">
        <span>Smart Menu Planning Powered by Particle Swarm Optimization</span>
        <span className="chip">Simulasi akademik</span>
      </div>
    </header>
  );
}
