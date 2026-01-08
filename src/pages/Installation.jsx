import React from 'react';
import { Download, Terminal, Play, Settings, Database, CheckCircle } from 'lucide-react';

export default function InstallationPage() {
    return (
        <div className="container" style={{ padding: '80px 24px', maxWidth: '900px' }}>
            <h1 style={{ fontSize: '3rem', marginBottom: '24px' }}>Installation Guide</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '48px' }}>
                Get Cyber Owl up and running on your local machine in minutes.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>

                {/* Step 1 */}
                <section>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', marginBottom: '16px' }}>
                        <div style={{ background: 'var(--primary)', color: '#000', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 'bold' }}>1</div>
                        Prerequisites
                    </h2>
                    <div style={{ background: 'var(--surface-color)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}><CheckCircle size={16} color="var(--primary)" /> Node.js (v16+)</li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}><CheckCircle size={16} color="var(--primary)" /> Python (v3.9+)</li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CheckCircle size={16} color="var(--primary)" /> PostgreSQL or SQLite</li>
                        </ul>
                    </div>
                </section>

                {/* Step 2 */}
                <section>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', marginBottom: '16px' }}>
                        <div style={{ background: 'var(--primary)', color: '#000', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 'bold' }}>2</div>
                        Backend Setup
                    </h2>
                    <div style={{ background: '#1e1e1e', color: '#abb2bf', padding: '24px', borderRadius: '8px', fontFamily: 'monospace', overflowX: 'auto' }}>
                        <div style={{ color: '#7f848e' }}># Clone the repository</div>
                        git clone https://github.com/cyber-owl/project.git<br /><br />

                        <div style={{ color: '#7f848e' }}># Navigate to backend</div>
                        cd project/backend<br /><br />

                        <div style={{ color: '#7f848e' }}># Create virtual environment</div>
                        python -m venv venv<br />
                        source venv/bin/activate  <span style={{ color: '#7f848e' }}># Windows: venv\Scripts\activate</span><br /><br />

                        <div style={{ color: '#7f848e' }}># Install dependencies</div>
                        pip install -r requirements.txt<br /><br />

                        <div style={{ color: '#7f848e' }}># Run server</div>
                        python manage.py runserver
                    </div>
                </section>

                {/* Step 3 */}
                <section>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.5rem', marginBottom: '16px' }}>
                        <div style={{ background: 'var(--primary)', color: '#000', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 'bold' }}>3</div>
                        Frontend Setup
                    </h2>
                    <div style={{ background: '#1e1e1e', color: '#abb2bf', padding: '24px', borderRadius: '8px', fontFamily: 'monospace', overflowX: 'auto' }}>
                        <div style={{ color: '#7f848e' }}># Navigate to frontend</div>
                        cd ../frontend<br /><br />

                        <div style={{ color: '#7f848e' }}># Install dependencies</div>
                        npm install<br /><br />

                        <div style={{ color: '#7f848e' }}># Start development server</div>
                        npm run dev
                    </div>
                </section>

            </div>
        </div>
    );
}
