import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getDocuments } from '../services/DocumentService';
import { useAuth } from '../services/AuthContext';
import { Search, ExternalLink } from 'lucide-react';

const DatabasePage = () => {
    const [documents, setDocuments] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        const fetchDocs = async () => {
            if (user) {
                const docs = await getDocuments(user);
                setDocuments(docs);
            }
        };
        fetchDocs();
    }, [user]);

    const filteredDocs = documents.filter(doc =>
        doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        JSON.stringify(doc.extractedData).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Layout>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                <div>
                    <h1 style={{ marginBottom: '8px' }}>Patient Records</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Centralized medical document database</p>
                </div>

                <div className="glass-panel" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px', width: '300px' }}>
                    <Search size={18} color="var(--text-secondary)" />
                    <input
                        type="text"
                        placeholder="Search by patient, diagnosis..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ background: 'transparent', border: 'none', color: 'white', width: '100%', outline: 'none' }}
                    />
                </div>
            </div>

            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <th style={{ padding: '16px', fontWeight: 500, fontSize: '14px', color: 'var(--text-secondary)' }}>File Name</th>
                            <th style={{ padding: '16px', fontWeight: 500, fontSize: '14px', color: 'var(--text-secondary)' }}>Patient Name</th>
                            <th style={{ padding: '16px', fontWeight: 500, fontSize: '14px', color: 'var(--text-secondary)' }}>Report Type</th>
                            <th style={{ padding: '16px', fontWeight: 500, fontSize: '14px', color: 'var(--text-secondary)' }}>Diagnosis</th>
                            <th style={{ padding: '16px', fontWeight: 500, fontSize: '14px', color: 'var(--text-secondary)' }}>Date</th>
                            <th style={{ padding: '16px', fontWeight: 500, fontSize: '14px', color: 'var(--text-secondary)' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDocs.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    No medical records found.
                                </td>
                            </tr>
                        ) : (
                            filteredDocs.map((doc) => (
                                <tr key={doc.id} style={{ borderTop: '1px solid var(--border-glass)', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '16px', fontWeight: 500 }}>{doc.fileName}</td>
                                    <td style={{ padding: '16px' }}>
                                        {doc.extractedData?.entities["Patient Name"] || '-'}
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <span style={{
                                            background: 'rgba(99, 102, 241, 0.2)',
                                            color: '#818cf8',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            fontSize: '12px'
                                        }}>
                                            {doc.extractedData?.entities["Report Type"] || 'Report'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        {doc.extractedData?.entities["Diagnosis"] || '-'}
                                    </td>
                                    <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                                        {new Date(doc.uploadDate).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <button style={{
                                            background: 'transparent',
                                            border: '1px solid var(--border-glass)',
                                            color: 'var(--text-accent)',
                                            padding: '6px 12px',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontSize: '12px'
                                        }}>
                                            View Report <ExternalLink size={12} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Layout>
    );
};

export default DatabasePage;
