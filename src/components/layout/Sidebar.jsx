import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, Leaf } from 'lucide-react';
import { navItems } from './navItems.js';

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className="sidebar" aria-label="Navigasi utama">
      <div className="brand">
        <Leaf size={22} aria-hidden />
        {!collapsed && <span>NutriSwarm</span>}
      </div>
      <nav>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} title={label} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} aria-hidden />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
      <button className="collapse-btn" onClick={onToggle} aria-label={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}>
        {collapsed ? <PanelLeftOpen size={18} /> : <><PanelLeftClose size={18} /><span>Perkecil</span></>}
      </button>
    </aside>
  );
}
