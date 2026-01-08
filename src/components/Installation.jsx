import React from 'react';
import { Download, Terminal, Play, Settings, Database } from 'lucide-react';

export default function Installation() {
    const steps = [
        {
            icon: <Download size={20} />,
            title: "Download Project",
            desc: "Get the complete source code ZIP file from the download section below."
        },
        {
            icon: <Terminal size={20} />,
            title: "extract & Install Dependencies",
            desc: "Extract the folder, open in VS Code, and run `npm install` and `pip install -r requirements.txt`."
        },
        {
            icon: <Database size={20} />,
            title: "Setup Database",
            desc: "Configure your local database settings in the `.env` file."
        },
        {
            icon: <Play size={20} />,
            title: "Run Application",
            desc: "Start the backend with `python manage.py runserver` and frontend with `npm run dev`."
        }
    ];

    return (
        <section id="installation" style={{ padding: '80px 0', backgroundColor: 'var(--surface-color)' }}>
            <div className="container">
                <h2 className="section-title">Installation Process</h2>
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    {steps.map((step, index) => (
                        <div key={index} style={{
                            display: 'flex',
                            gap: '20px',
                            marginBottom: '32px',
                            opacity: 0,
                            animation: `fadeIn 0.5s ease-out forwards ${index * 0.1}s`
                        }}>
                            <div style={{
                                width: '40px', height: '40px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--bg-color)',
                                border: '1px solid var(--border-color)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--secondary)',
                                marginTop: '4px',
                                flexShrink: 0
                            }}>
                                {step.icon}
                            </div>
                            <div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>{step.title}</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>{step.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
