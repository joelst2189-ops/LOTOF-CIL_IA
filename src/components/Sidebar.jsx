import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Link to="/" className="brand-link">
                    <h2>LotoAnálise</h2>
                </Link>
            </div>
            <nav className="sidebar-nav">
                <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    Dashboard
                </NavLink>
                <NavLink to="/palpites" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    🎯 Palpites Recomendados
                </NavLink>
                <NavLink to="/analise" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    Análises Detalhadas
                </NavLink>
                <NavLink to="/gerador" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                    Gerador de Jogos
                </NavLink>
            </nav>
        </aside>
    );
};

export default Sidebar;
