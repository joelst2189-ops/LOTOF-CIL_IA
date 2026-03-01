import React from 'react';
import './StatCard.css';

const StatCard = ({ title, value, description, color = 'primary' }) => {
    return (
        <div className={`stat-card border-${color}`}>
            <h3 className="stat-title">{title}</h3>
            <div className={`stat-value text-${color}`}>{value}</div>
            {description && <p className="stat-desc">{description}</p>}
        </div>
    );
};

export default StatCard;
