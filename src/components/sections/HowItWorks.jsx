import React from 'react';
import { MessageSquare, Cpu, AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

export default function HowItWorks() {
    const { t } = useLanguage();

    const steps = [
        { icon: MessageSquare, title: t('how.s1.title'), num: '01' },
        { icon: Cpu, title: t('how.s2.title'), num: '02' },
        { icon: AlertTriangle, title: t('how.s3.title'), num: '03' },
        { icon: CheckCircle, title: t('how.s4.title'), num: '04' }
    ];

    return (
        <section style={{
            padding: '64px 0',
            background: 'transparent',
            position: 'relative'
        }}>
            <div className="container">
                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    style={{
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        textAlign: 'center',
                        marginBottom: '8px',
                        color: 'rgba(122, 47, 232, 0.8)',
                        textTransform: 'uppercase',
                        letterSpacing: '2px'
                    }}
                >
                    Process
                </motion.p>
                <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    style={{
                        fontSize: '1.5rem',
                        fontWeight: '600',
                        textAlign: 'center',
                        marginBottom: '40px',
                        color: 'var(--text-color)'
                    }}
                >
                    {t('how.title')}
                </motion.h2>

                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                }} className="how-grid">
                    {steps.map((item, index) => (
                        <React.Fragment key={index}>
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -4 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '12px 16px',
                                    borderRadius: '8px',
                                    background: 'rgba(122, 47, 232, 0.04)',
                                    border: '1px solid rgba(122, 47, 232, 0.12)',
                                    cursor: 'default',
                                    minWidth: '160px',
                                    transition: 'border-color 0.2s ease'
                                }}
                            >
                                <div style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    background: 'rgba(122, 47, 232, 0.1)',
                                    border: '1px solid rgba(122, 47, 232, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <item.icon size={18} color="rgba(122, 47, 232, 0.85)" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <span style={{
                                        fontSize: '0.65rem',
                                        fontWeight: '600',
                                        color: 'rgba(122, 47, 232, 0.6)'
                                    }}>
                                        {item.num}
                                    </span>
                                    <span style={{
                                        fontSize: '0.8rem',
                                        fontWeight: '500',
                                        color: 'var(--text-color)',
                                        display: 'block'
                                    }}>
                                        {item.title}
                                    </span>
                                </div>
                            </motion.div>

                            {index < steps.length - 1 && (
                                <ChevronRight 
                                    size={16} 
                                    color="rgba(122, 47, 232, 0.3)" 
                                    style={{ flexShrink: 0 }}
                                    className="step-connector"
                                />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </section>
    );
}
