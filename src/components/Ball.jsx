import React from 'react';
import './Ball.css';

const Ball = ({ number, isActive = true }) => {
    return (
        <div className={`ball ${isActive ? 'active' : ''}`}>
            {number}
        </div>
    );
};

export default Ball;
