import React from 'react';

export default function Footer() {
    return (
        <footer style={{
            padding: '40px 0',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--surface-color)',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem'
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <strong style={{ display: 'block', color: 'var(--text-color)', marginBottom: '4px' }}>Cyber Owl</strong>
                    Final Year Engineering Project
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div>Academic Year 2025–2026</div>
                    <div>Anjuman-I-Islam's A.R. Kalsekar Polytechnic</div>
                </div>
            </div>
        </footer>
    );
}
