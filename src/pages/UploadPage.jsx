import { useState } from 'react';
import Layout from '../components/Layout';
import { UploadCloud, File, CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { mockProcessDocument, addDocument } from '../services/DocumentService';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';

const UploadPage = () => {
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState(null);
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const processFile = async () => {
        if (!file) return;
        setIsProcessing(true);
        try {
            const doc = await mockProcessDocument(file);
            await addDocument(doc, user);
            setResult(doc);
        } catch (error) {
            console.error("Processing failed", error);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Layout>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ marginBottom: '8px' }}>Upload Document</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Upload files for OCR and AI extraction</p>
            </div>

            {!result ? (
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <div
                        className="glass-panel"
                        style={{
                            height: '300px',
                            border: `2px dashed ${isDragging ? '#c084fc' : 'var(--border-glass)'}`,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: isDragging ? 'rgba(192, 132, 252, 0.1)' : 'var(--bg-glass)',
                            transition: 'all 0.3s',
                            cursor: 'pointer'
                        }}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById('fileInput').click()}
                    >
                        <input
                            id="fileInput"
                            type="file"
                            style={{ display: 'none' }}
                            onChange={(e) => setFile(e.target.files[0])}
                            accept="image/*,.pdf"
                        />

                        {file ? (
                            <div style={{ textAlign: 'center' }}>
                                <File size={48} color="#c084fc" style={{ marginBottom: '16px' }} />
                                <p style={{ fontSize: '18px', fontWeight: 500 }}>{file.name}</p>
                                <p style={{ color: 'var(--text-secondary)' }}>{(file.size / 1024).toFixed(2)} KB</p>
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <UploadCloud size={64} style={{ marginBottom: '20px', color: 'var(--text-secondary)' }} />
                                <p style={{ fontSize: '18px', marginBottom: '8px' }}>Drag & Drop or Click to Upload</p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Supports PDF, PNG, JPG</p>
                            </div>
                        )}
                    </div>

                    {file && (
                        <button
                            className="btn-primary"
                            style={{ width: '100%', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                            onClick={processFile}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <>
                                    <Loader2 size={20} className="spin-animation" style={{ animation: 'spin 1s linear infinite' }} /> Processing...
                                </>
                            ) : (
                                'Start Extraction'
                            )}
                        </button>
                    )}

                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                </div>
            ) : (
                <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(45, 212, 191, 0.2)', color: '#2dd4bf', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <CheckCircle size={32} />
                        </div>
                        <h2>Extraction Complete</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Data extracted and saved to database.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                        <div className="glass-panel" style={{ padding: '24px' }}>
                            <h3 style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>Structured Data</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(100px, auto) 1fr', gap: '12px 24px' }}>
                                {Object.entries(result.extractedData.entities).map(([key, value]) => (
                                    <>
                                        <div key={`${key}-label`} style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{key}</div>
                                        <div key={`${key}-val`} style={{ textAlign: 'right', fontWeight: 500 }}>{value}</div>
                                    </>
                                ))}
                            </div>
                        </div>

                        <div className="glass-panel" style={{ padding: '24px' }}>
                            <h3 style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>Summary</h3>
                            <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)' }}>{result.extractedData.summary}</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px', gap: '20px' }}>
                        <button
                            className="glass-panel"
                            style={{ padding: '12px 24px', cursor: 'pointer', color: 'white', fontWeight: 600 }}
                            onClick={() => { setFile(null); setResult(null); }}
                        >
                            Upload Another
                        </button>
                        <button
                            className="btn-primary"
                            onClick={() => navigate('/database')}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            View in Database <ArrowRight size={18} />
                        </button>
                    </div>
                    <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
                </div>
            )}
        </Layout>
    );
};

export default UploadPage;
