'use client';

import { useState, useEffect } from 'react';

export default function DashboardPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [links, setLinks] = useState([]);
    const [applications, setApplications] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newPropertyAddress, setNewPropertyAddress] = useState('');
    const [newNotes, setNewNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [copySuccess, setCopySuccess] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const saved = sessionStorage.getItem('dashboard_auth');
        if (saved === 'true') {
            setIsAuthenticated(true);
            fetchData();
        }
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        // Simple password check - in production, use proper auth
        if (password === (process.env.NEXT_PUBLIC_DASHBOARD_PASSWORD || 'admin123')) {
            setIsAuthenticated(true);
            sessionStorage.setItem('dashboard_auth', 'true');
            setError('');
            fetchData();
        } else {
            setError('Incorrect password');
        }
    };

    const fetchData = async () => {
        try {
            const [linksRes, appsRes] = await Promise.all([
                fetch('/api/links'),
                fetch('/api/applications'),
            ]);
            const linksData = await linksRes.json();
            const appsData = await appsRes.json();
            setLinks(Array.isArray(linksData) ? linksData : []);
            setApplications(Array.isArray(appsData) ? appsData : []);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        }
    };

    const handleCreateLink = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/links', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    propertyAddress: newPropertyAddress,
                    notes: newNotes,
                }),
            });
            if (res.ok) {
                setShowCreateModal(false);
                setNewPropertyAddress('');
                setNewNotes('');
                fetchData();
            }
        } catch (err) {
            console.error('Failed to create link:', err);
        }
        setLoading(false);
    };

    const copyToClipboard = async (token) => {
        const url = `${window.location.origin}/apply/${token}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopySuccess(token);
            setTimeout(() => setCopySuccess(null), 2000);
        } catch (err) {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = url;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopySuccess(token);
            setTimeout(() => setCopySuccess(null), 2000);
        }
    };

    const downloadPDF = async (appId, name) => {
        try {
            const res = await fetch(`/api/pdf?id=${appId}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Rental_Application_${name}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error('Failed to download PDF:', err);
        }
    };

    const totalLinks = links.length;
    const pendingLinks = links.filter(l => l.status === 'pending').length;
    const submittedApps = applications.length;

    if (!isAuthenticated) {
        return (
            <main>
                <div className="login-container">
                    <div className="card card--glass card--glow login-card">
                        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔐</div>
                            <h2 className="card__title" style={{ fontSize: '1.5rem' }}>Dashboard Login</h2>
                            <p className="card__subtitle">Enter your password to access the dashboard</p>
                        </div>
                        <form onSubmit={handleLogin}>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter dashboard password"
                                    autoFocus
                                />
                                {error && <div className="form-error">{error}</div>}
                            </div>
                            <button type="submit" className="btn btn--primary btn--full btn--lg">
                                Sign In →
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main>
            <div className="page-wrapper page-wrapper--wide">
                <div className="section-header">
                    <h1 className="section-header__title">Dashboard</h1>
                    <p className="section-header__subtitle">
                        Manage your rental applications and shareable links
                    </p>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-card__value">{totalLinks}</div>
                        <div className="stat-card__label">Total Links</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card__value">{pendingLinks}</div>
                        <div className="stat-card__label">Pending</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-card__value">{submittedApps}</div>
                        <div className="stat-card__label">Submitted</div>
                    </div>
                </div>

                {/* Application Links */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <div className="card__header">
                        <div>
                            <h2 className="card__title">Application Links</h2>
                            <div className="card__subtitle">Generate and manage shareable links for prospective tenants</div>
                        </div>
                        <button
                            className="btn btn--primary"
                            onClick={() => setShowCreateModal(true)}
                        >
                            + New Link
                        </button>
                    </div>

                    {links.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state__icon">🔗</div>
                            <p className="empty-state__text">No application links yet</p>
                            <button
                                className="btn btn--primary"
                                onClick={() => setShowCreateModal(true)}
                            >
                                Create Your First Link
                            </button>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Property Address</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th>Application Link</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {links.map((link) => (
                                        <tr key={link.token}>
                                            <td style={{ fontWeight: 500 }}>
                                                {link.propertyAddress || <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>No address</span>}
                                            </td>
                                            <td>
                                                <span className={`badge badge--${link.status}`}>
                                                    <span className="badge__dot"></span>
                                                    {link.status}
                                                </span>
                                            </td>
                                            <td style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                                                {new Date(link.createdAt).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric'
                                                })}
                                            </td>
                                            <td>
                                                <div className="copy-link">
                                                    <span className="copy-link__text">
                                                        {typeof window !== 'undefined' ? `${window.location.origin}/apply/${link.token}` : `/apply/${link.token}`}
                                                    </span>
                                                    <button
                                                        className="copy-link__btn"
                                                        onClick={() => copyToClipboard(link.token)}
                                                    >
                                                        {copySuccess === link.token ? '✓ Copied' : 'Copy'}
                                                    </button>
                                                </div>
                                            </td>
                                            <td>
                                                {link.status === 'submitted' && link.applicationId && (
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <a
                                                            href={`/review/${link.applicationId}`}
                                                            className="btn btn--secondary btn--sm"
                                                        >
                                                            View
                                                        </a>
                                                        <button
                                                            className="btn btn--accent btn--sm"
                                                            onClick={() => {
                                                                const app = applications.find(a => a.id === link.applicationId);
                                                                if (app) downloadPDF(app.id, `${app.data.firstName}_${app.data.lastName}`);
                                                            }}
                                                        >
                                                            📄 PDF
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Submitted Applications */}
                {applications.length > 0 && (
                    <div className="card">
                        <div className="card__header">
                            <div>
                                <h2 className="card__title">Submitted Applications</h2>
                                <div className="card__subtitle">Review completed tenant applications</div>
                            </div>
                        </div>
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Applicant</th>
                                        <th>Property</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Submitted</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applications.map((app) => (
                                        <tr key={app.id}>
                                            <td style={{ fontWeight: 600 }}>
                                                {app.data.firstName} {app.data.lastName}
                                            </td>
                                            <td>{app.propertyAddress || '—'}</td>
                                            <td style={{ fontSize: '0.85rem' }}>{app.data.email}</td>
                                            <td style={{ fontSize: '0.85rem' }}>{app.data.phone}</td>
                                            <td style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                                                {new Date(app.submittedAt).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric'
                                                })}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <a
                                                        href={`/review/${app.id}`}
                                                        className="btn btn--secondary btn--sm"
                                                    >
                                                        Review
                                                    </a>
                                                    <button
                                                        className="btn btn--accent btn--sm"
                                                        onClick={() => downloadPDF(app.id, `${app.data.firstName}_${app.data.lastName}`)}
                                                    >
                                                        📄 PDF
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Link Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3 className="modal__title">Create Application Link</h3>
                        <form onSubmit={handleCreateLink}>
                            <div className="form-group">
                                <label className="form-label">Property Address</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={newPropertyAddress}
                                    onChange={(e) => setNewPropertyAddress(e.target.value)}
                                    placeholder="e.g. 123 Main St, Apt 4B, Los Angeles, CA 90001"
                                    autoFocus
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Notes (optional)</label>
                                <textarea
                                    className="form-textarea"
                                    value={newNotes}
                                    onChange={(e) => setNewNotes(e.target.value)}
                                    placeholder="Any notes about this application..."
                                    rows={3}
                                />
                            </div>
                            <div className="modal__actions">
                                <button
                                    type="button"
                                    className="btn btn--ghost"
                                    onClick={() => setShowCreateModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn--primary"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <><span className="spinner"></span> Creating...</>
                                    ) : (
                                        'Generate Link'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}
