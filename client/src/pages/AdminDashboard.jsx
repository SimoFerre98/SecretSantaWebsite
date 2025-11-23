import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { Trash2, RefreshCw, Users, ChevronDown, ChevronUp, LogOut } from 'lucide-react';

export default function AdminDashboard() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedGroup, setExpandedGroup] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!localStorage.getItem('admin_auth')) {
            navigate('/admin');
            return;
        }
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const data = await api.get('/admin/data');
            setGroups(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const deleteGroup = async (id) => {
        if (!window.confirm('Sei sicuro di voler eliminare questo gruppo?')) return;
        try {
            await api.delete(`/admin/groups/${id}`);
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const removeParticipant = async (groupId, participantId) => {
        if (!window.confirm('Rimuovere questo partecipante?')) return;
        try {
            await api.delete(`/groups/${groupId}/participants/${participantId}`);
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const shuffleGroup = async (groupId) => {
        if (!window.confirm('Avviare l\'estrazione per questo gruppo?')) return;
        try {
            const res = await api.post(`/groups/${groupId}/shuffle`);
            if (res.success) {
                alert('Estrazione completata!');
                fetchData();
            } else {
                alert('Errore: ' + res.message);
            }
        } catch (err) {
            console.error(err);
            alert('Errore durante l\'estrazione');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('admin_auth');
        navigate('/');
    };

    if (loading) return <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>Caricamento...</div>;

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 className="title-gradient" style={{ fontSize: '2rem' }}>Admin Dashboard</h1>
                <button onClick={handleLogout} className="btn btn-secondary" style={{ display: 'flex', gap: '0.5rem' }}>
                    <LogOut size={18} /> Logout
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {groups.map(group => (
                    <div key={group.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{group.name}</h2>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                    Codice: <strong style={{ color: 'var(--text-primary)' }}>{group.code}</strong> •
                                    Partecipanti: {group.participants.length} •
                                    {group.isShuffled ? <span style={{ color: '#6ee7b7' }}> Estrazione Fatta</span> : <span style={{ color: '#fca5a5' }}> In Attesa</span>}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => shuffleGroup(group.id)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }} title="Esegui Estrazione">
                                    <RefreshCw size={18} />
                                </button>
                                <button onClick={() => deleteGroup(group.id)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', color: '#f43f5e', borderColor: '#f43f5e' }} title="Elimina Gruppo">
                                    <Trash2 size={18} />
                                </button>
                                <button onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                                    {expandedGroup === group.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                </button>
                            </div>
                        </div>

                        {expandedGroup === group.id && (
                            <div className="animate-fade-in" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
                                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Partecipanti</h3>
                                {group.participants.length === 0 ? (
                                    <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Nessun partecipante.</p>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                                        {group.participants.map(p => (
                                            <div key={p.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div>
                                                    <div style={{ fontWeight: 'bold' }}>{p.username}</div>
                                                    {group.isShuffled && group.matches && (
                                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                            → {group.participants.find(t => t.id === group.matches[p.id])?.username || '?'}
                                                        </div>
                                                    )}
                                                </div>
                                                <button onClick={() => removeParticipant(group.id, p.id)} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: '0.25rem' }} title="Rimuovi">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}

                {groups.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem' }}>
                        Nessun gruppo presente.
                    </div>
                )}
            </div>
        </div>
    );
}
