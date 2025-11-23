import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { Gift, User, Sparkles, Copy } from 'lucide-react';

export default function GroupDashboard() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState(null);
    const [wishlist, setWishlist] = useState('');
    const [savingWishlist, setSavingWishlist] = useState(false);

    useEffect(() => {
        const storedUserId = localStorage.getItem(`user_group_${id}`);
        if (!storedUserId) {
            navigate('/');
            return;
        }
        setUserId(storedUserId);
        fetchGroup();
    }, [id, navigate]);

    const fetchGroup = async () => {
        try {
            const data = await api.get(`/groups/${id}`);
            setGroup(data);

            // Set initial wishlist
            const storedUserId = localStorage.getItem(`user_group_${id}`);
            const me = data.participants.find(p => p.id === storedUserId);
            if (me) setWishlist(me.wishlist || '');

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveWishlist = async () => {
        setSavingWishlist(true);
        try {
            await api.post(`/groups/${id}/wishlist`, { userId, wishlist });
            // Refresh to confirm
            await fetchGroup();
        } catch (err) {
            console.error(err);
        } finally {
            setSavingWishlist(false);
        }
    };

    const copyCode = () => {
        navigator.clipboard.writeText(group.code);
        alert('Codice copiato!');
    };

    if (loading) return <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>Caricamento...</div>;
    if (!group) return <div className="container">Gruppo non trovato</div>;

    const me = group.participants.find(p => p.id === userId);
    const myTargetId = group.matches ? group.matches[userId] : null;
    const myTarget = myTargetId ? group.participants.find(p => p.id === myTargetId) : null;

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>

            {/* Header */}
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 className="title-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{group.name}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                        <span>Codice Gruppo: <strong style={{ color: 'var(--text-primary)' }}>{group.code}</strong></span>
                        <button onClick={copyCode} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}><Copy size={14} /></button>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Ciao,</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{me?.username}</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                {/* Left Column: Status & Target */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Status Card */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Sparkles size={24} color="var(--accent-primary)" />
                            Stato Estrazione
                        </h2>

                        {group.isShuffled ? (
                            <div style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                                <strong>Estrazione Completata!</strong>
                                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Il tuo Secret Santa è stato assegnato.</p>
                            </div>
                        ) : (
                            <div style={{ background: 'rgba(244, 63, 94, 0.2)', color: '#fca5a5', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                                <strong>In Attesa dell'Estrazione</strong>
                                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Invita i tuoi amici e attendi che l'admin avvii l'estrazione.</p>
                            </div>
                        )}
                    </div>

                    {/* Target Reveal Card (Only if shuffled) */}
                    {group.isShuffled && myTarget && (
                        <div className="glass-panel animate-fade-in" style={{ padding: '2rem', border: '1px solid var(--accent-primary)' }}>
                            <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Il tuo Destinatario</h2>
                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎁</div>
                                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Devi fare un regalo a:</h3>
                                <div style={{ fontSize: '2rem', fontWeight: 'bold', className: 'title-gradient' }}>{myTarget.username}</div>
                            </div>

                            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '0.5rem' }}>
                                <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>La sua Wishlist</h4>
                                <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                                    {myTarget.wishlist || "Nessuna preferenza specificata."}
                                </p>
                            </div>
                        </div>
                    )}

                </div>

                {/* Right Column: My Wishlist & Participants */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* My Wishlist */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Gift size={24} color="var(--accent-primary)" />
                            La tua Wishlist
                        </h2>
                        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            Scrivi qui cosa ti piacerebbe ricevere. Il tuo Secret Santa lo vedrà!
                        </p>
                        <textarea
                            className="input-field"
                            rows="6"
                            placeholder="Es. Un libro di cucina, calzini colorati, o qualsiasi cosa a tema Star Wars..."
                            value={wishlist}
                            onChange={e => setWishlist(e.target.value)}
                            style={{ resize: 'vertical', marginBottom: '1rem' }}
                        />
                        <button
                            onClick={handleSaveWishlist}
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={savingWishlist}
                        >
                            {savingWishlist ? 'Salvataggio...' : 'Salva Wishlist'}
                        </button>
                    </div>

                    {/* Participants List */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Users size={24} color="var(--accent-primary)" />
                            Partecipanti ({group.participants.length})
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {group.participants.map(p => (
                                <div key={p.id} style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                        {p.username.charAt(0).toUpperCase()}
                                    </div>
                                    <span>{p.username}</span>
                                    {p.id === userId && <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>(Tu)</span>}
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
