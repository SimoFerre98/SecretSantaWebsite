import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { Gift, Users, ArrowRight, Lock } from 'lucide-react';

export default function Home() {
    const [mode, setMode] = useState('menu'); // menu, create, join
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Create Form State
    const [createForm, setCreateForm] = useState({
        name: '',
        creatorName: '',
        isPrivate: false,
        password: ''
    });

    // Join Form State
    const [joinForm, setJoinForm] = useState({
        groupCode: '',
        username: '',
        password: ''
    });

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/groups', createForm);
            if (res.success) {
                // Auto join the creator
                const joinRes = await api.post('/groups/join', {
                    groupCode: res.group.code,
                    username: createForm.creatorName,
                    password: createForm.password
                });

                if (joinRes.success) {
                    localStorage.setItem(`user_group_${res.group.id}`, joinRes.userId);
                    navigate(`/group/${res.group.id}`);
                }
            } else {
                setError(res.message);
            }
        } catch (err) {
            setError('Failed to create group');
        } finally {
            setLoading(false);
        }
    };

    const handleJoin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/groups/join', joinForm);
            if (res.success) {
                localStorage.setItem(`user_group_${res.group.id}`, res.userId);
                navigate(`/group/${res.group.id}`);
            } else {
                setError(res.message);
            }
        } catch (err) {
            setError('Failed to join group');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>

                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <Gift size={48} className="title-gradient" style={{ marginBottom: '1rem' }} />
                    <h1 className="title-gradient" style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem' }}>Secret Santa</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Organizza lo scambio regali perfetto con i tuoi amici.</p>
                </div>

                {error && (
                    <div style={{ background: 'rgba(244, 63, 94, 0.2)', color: '#fca5a5', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                {mode === 'menu' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <button onClick={() => setMode('create')} className="btn btn-primary" style={{ width: '100%', justifyContent: 'space-between' }}>
                            <span>Crea un nuovo gruppo</span>
                            <ArrowRight size={20} />
                        </button>
                        <button onClick={() => setMode('join')} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'space-between' }}>
                            <span>Unisciti a un gruppo</span>
                            <Users size={20} />
                        </button>
                        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                            <a href="/admin" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textDecoration: 'none' }}>Admin Login</a>
                        </div>
                    </div>
                )}

                {mode === 'create' && (
                    <form onSubmit={handleCreate} className="animate-fade-in">
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Crea Gruppo</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Nome del Gruppo"
                                className="input-field"
                                required
                                value={createForm.name}
                                onChange={e => setCreateForm({ ...createForm, name: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Il tuo nome (Admin)"
                                className="input-field"
                                required
                                value={createForm.creatorName}
                                onChange={e => setCreateForm({ ...createForm, creatorName: e.target.value })}
                            />

                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                                <input
                                    type="checkbox"
                                    checked={createForm.isPrivate}
                                    onChange={e => setCreateForm({ ...createForm, isPrivate: e.target.checked })}
                                />
                                Gruppo Privato (richiede password)
                            </label>

                            {createForm.isPrivate && (
                                <div style={{ position: 'relative' }}>
                                    <Lock size={16} style={{ position: 'absolute', left: '10px', top: '14px', color: 'var(--text-secondary)' }} />
                                    <input
                                        type="password"
                                        placeholder="Imposta Password"
                                        className="input-field"
                                        style={{ paddingLeft: '2.2rem' }}
                                        required
                                        value={createForm.password}
                                        onChange={e => setCreateForm({ ...createForm, password: e.target.value })}
                                    />
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setMode('menu')} className="btn btn-secondary" style={{ flex: 1 }}>Indietro</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
                                    {loading ? 'Creazione...' : 'Crea Gruppo'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {mode === 'join' && (
                    <form onSubmit={handleJoin} className="animate-fade-in">
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Unisciti al Gruppo</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Codice Gruppo (es. X7Y2Z1)"
                                className="input-field"
                                required
                                value={joinForm.groupCode}
                                onChange={e => setJoinForm({ ...joinForm, groupCode: e.target.value.toUpperCase() })}
                            />
                            <input
                                type="text"
                                placeholder="Il tuo nome"
                                className="input-field"
                                required
                                value={joinForm.username}
                                onChange={e => setJoinForm({ ...joinForm, username: e.target.value })}
                            />
                            <input
                                type="password"
                                placeholder="Password (se richiesta)"
                                className="input-field"
                                value={joinForm.password}
                                onChange={e => setJoinForm({ ...joinForm, password: e.target.value })}
                            />

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="button" onClick={() => setMode('menu')} className="btn btn-secondary" style={{ flex: 1 }}>Indietro</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
                                    {loading ? 'Entra...' : 'Entra'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

            </div>
        </div>
    );
}
