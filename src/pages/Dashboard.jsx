import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Shield,
    Activity,
    AlertTriangle,
    Users,
    Server,
    Clock,
    ArrowUp,
    ArrowDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch stats from backend
        const fetchStats = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/stats');
                if (response.ok) {
                    const data = await response.json();
                    setStats(data);
                }
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <div className="animate-spin" style={{ width: 40, height: 40, border: '4px solid var(--primary)', borderTopColor: 'transparent', borderRadius: '50%' }} />
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <motion.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
            >
                <motion.div variants={itemVariants} style={{ marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                        Welcome back, {user?.name || 'Guardian'}
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
                        Here is your security overview for today.
                    </p>
                </motion.div>

                {/* Stats Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '3rem'
                }}>
                    <StatCard
                        icon={<Shield size={24} color="#7A2FE8" />}
                        label="Threats Blocked"
                        value={stats?.threatsBlocked || 0}
                        trend="+12%"
                        trendColor="#4CAF50"
                    />
                    <StatCard
                        icon={<Activity size={24} color="#5B8CFF" />}
                        label="System Health"
                        value={`${stats?.systemHealth || 0}%`}
                        trend="Stable"
                        trendColor="#5B8CFF"
                    />
                    <StatCard
                        icon={<Server size={24} color="#F2A65A" />}
                        label="Active Monitors"
                        value={stats?.activeMonitors || 0}
                        trend="+2"
                        trendColor="#4CAF50"
                    />
                    <StatCard
                        icon={<Users size={24} color="#E91E63" />}
                        label="Users Protected"
                        value="143"
                        trend="+5%"
                        trendColor="#4CAF50"
                    />
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '2rem'
                }}>
                    {/* Recent Alerts */}
                    <motion.div
                        variants={itemVariants}
                        className="card"
                        style={{ height: '100%' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Recent Alerts</h3>
                            <button className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '0.9rem' }}>View All</button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {stats?.recentAlerts?.map((alert) => (
                                <div key={alert.id} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    padding: '12px',
                                    backgroundColor: 'rgba(0,0,0,0.03)',
                                    borderRadius: '8px',
                                    borderLeft: `4px solid ${getAlertColor(alert.type)}`
                                }}>
                                    <AlertTriangle size={20} color={getAlertColor(alert.type)} />
                                    <div style={{ flex: 1 }}>
                                        <p style={{ margin: 0, fontWeight: 500 }}>{alert.message}</p>
                                        <small style={{ color: 'var(--text-secondary)' }}>{alert.time}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Traffic/Activity Chart Placeholder */}
                    <motion.div
                        variants={itemVariants}
                        className="card"
                        style={{ height: '100%' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Network Traffic</h3>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }}></span>
                                <small style={{ color: 'var(--text-secondary)' }}>Inbound</small>
                            </div>
                        </div>

                        <div style={{
                            height: '240px',
                            display: 'flex',
                            alignItems: 'flex-end',
                            justifyContent: 'space-between',
                            paddingTop: '20px'
                        }}>
                            {stats?.trafficData?.map((data, index) => (
                                <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${(data.value / 800) * 100}%` }}
                                        transition={{ duration: 1, ease: 'easeOut', delay: index * 0.1 }}
                                        style={{
                                            width: '30%',
                                            background: 'linear-gradient(to top, var(--primary), var(--secondary))',
                                            borderRadius: '4px 4px 0 0',
                                            opacity: 0.8
                                        }}
                                    />
                                    <small style={{ marginTop: '8px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{data.name}</small>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

const StatCard = ({ icon, label, value, trend, trendColor }) => (
    <motion.div
        className="card"
        whileHover={{ y: -5 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
    >
        <div>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>{label}</p>
            <h2 style={{ margin: 0, fontSize: '2rem' }}>{value}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', color: trendColor }}>
                {trend.startsWith('+') ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                <small style={{ fontWeight: 600 }}>{trend}</small>
            </div>
        </div>
        <div style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(122, 47, 232, 0.1)'
        }}>
            {icon}
        </div>
    </motion.div>
);

const getAlertColor = (type) => {
    switch (type) {
        case 'critical': return '#E91E63';
        case 'warning': return '#F2A65A';
        case 'info': return '#5B8CFF';
        default: return '#999';
    }
};

export default Dashboard;
