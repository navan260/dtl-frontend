import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, Database, LogOut, Stethoscope, FileText, User } from 'lucide-react';
import { useAuth } from '../services/AuthContext';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const isDoctor = user?.role === 'doctor';

    const doctorNavItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Overview', path: '/' },
        { icon: <Database size={20} />, label: 'Patient Records', path: '/database' },
    ];

    const patientNavItems = [
        { icon: <LayoutDashboard size={20} />, label: 'My Dashboard', path: '/' },
        { icon: <UploadCloud size={20} />, label: 'Upload Report', path: '/upload' },
        { icon: <FileText size={20} />, label: 'My History', path: '/database' },
    ];

    const navItems = isDoctor ? doctorNavItems : patientNavItems;

    return (
        <div style={{
            width: '260px',
            height: '100vh',
            background: 'rgba(22, 24, 50, 0.9)',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid var(--border-glass)',
            display: 'flex',
            flexDirection: 'column',
            padding: '20px',
            position: 'fixed',
            left: 0,
            top: 0
        }}>
            <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '10px' }}>
                <div style={{ width: '40px', height: '40px', background: isDoctor ? 'var(--secondary-gradient)' : 'var(--primary-gradient)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                    {isDoctor ? <Stethoscope size={24} /> : <User size={24} />}
                </div>
                <div>
                    <h3 style={{ fontSize: '18px' }}>MediScan</h3>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{isDoctor ? 'Doctor Portal' : 'Patient Portal'}</p>
                </div>
            </div>

            <nav style={{ flex: 1 }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            marginBottom: '8px',
                            color: isActive ? 'white' : 'var(--text-secondary)',
                            background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                            transition: 'all 0.2s'
                        })}
                    >
                        {item.icon}
                        <span style={{ fontWeight: 500 }}>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', paddingLeft: '10px' }}>
                    <div style={{ width: '32px', height: '32px', background: 'var(--bg-glass)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', border: '1px solid var(--border-glass)' }}>
                        {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <p style={{ fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{user?.name || user?.email}</p>
                        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', textTransform: 'capitalize' }}>{user?.role}</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        border: 'none',
                        padding: '10px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    <LogOut size={16} /> Sign Out
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
