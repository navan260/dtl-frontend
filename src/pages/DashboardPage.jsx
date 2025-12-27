import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getDocuments } from '../services/DocumentService';
import { useAuth } from '../services/AuthContext';
import { FileText, Activity, Users, Plus, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ total: 0, patients: 0, reports: 0 });
    const [recentDocs, setRecentDocs] = useState([]);
    const navigate = useNavigate();
    const isDoctor = user?.role === 'doctor';

    useEffect(() => {
        const fetchDocs = async () => {
            const docs = await getDocuments(user);

            if (isDoctor) {
                const uniquePatients = new Set(docs.map(d => d.extractedData?.entities["Patient Name"])).size;
                setStats({
                    total: docs.length,
                    patients: uniquePatients,
                    reports: docs.length
                });
            } else {
                setStats({
                    total: docs.length,
                    reports: docs.length,
                    patients: 1 // Self
                });
            }

            setRecentDocs(docs.slice(0, 5));
        };

        if (user) {
            fetchDocs();
        }
    }, [user, isDoctor]);

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${color}20`, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={24} />
            </div>
            <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '4px' }}>{title}</p>
                <h3 style={{ fontSize: '24px' }}>{value}</h3>
            </div>
        </div>
    );

    return (
        <Layout>
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ marginBottom: '8px' }}>{isDoctor ? 'Medical Overview' : 'My Health Records'}</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        {isDoctor ? 'Overview of patient reports and processing' : 'Track and manage your medical history'}
                    </p>
                </div>
                {!isDoctor && (
                    <button
                        className="btn-primary"
                        onClick={() => navigate('/upload')}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <Plus size={18} /> Upload Report
                    </button>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <StatCard title={isDoctor ? "Total Reports" : "My Uploads"} value={stats.total} icon={FileText} color="#6366f1" />
                {isDoctor ? (
                    <StatCard title="Active Patients" value={stats.patients} icon={Users} color="#2dd4bf" />
                ) : (
                    <StatCard title="Recent Activity" value="Just now" icon={Clock} color="#2dd4bf" />
                )}
                <StatCard title="Processing Accuracy" value="99.8%" icon={Activity} color="#a855f7" />
            </div>

            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>{isDoctor ? 'Recent Patient Reports' : 'Recent Uploads'}</h2>
            <div className="glass-panel" style={{ padding: '20px' }}>
                {recentDocs.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '20px' }}>
                        {isDoctor ? 'No medical documents uploaded yet.' : 'You haven\'t uploaded any documents.'}
                    </p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-glass)', textAlign: 'left' }}>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Report Name</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>{isDoctor ? 'Patient' : 'Extracted Patient'}</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Type</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentDocs.map((doc) => (
                                <tr key={doc.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                                    <td style={{ padding: '16px 12px' }}>{doc.fileName}</td>
                                    <td style={{ padding: '16px 12px' }}>{doc.extractedData?.entities["Patient Name"] || '-'}</td>
                                    <td style={{ padding: '16px 12px' }}>
                                        <span style={{
                                            background: 'rgba(168, 85, 247, 0.2)',
                                            color: '#c084fc',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            fontSize: '12px'
                                        }}>
                                            {doc.extractedData?.entities["Report Type"] || 'Report'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>{new Date(doc.uploadDate).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </Layout>
    );
};

export default DashboardPage;
