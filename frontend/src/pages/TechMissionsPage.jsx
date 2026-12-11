import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const TechMissionsPage = () => {
    const [missions, setMissions] = useState([]);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const loadMissions = async () => {
        const res = await api.get('/interventions');
        setMissions(res.data.interventions);
    }

    useEffect(() => {
        loadMissions().catch(() => setError('Erreur chargement des missions'));
    }, []);

    const changeStatut = async (id, statut) => {
        setError('');
        setMessage('');
        try {
            await api.patch(`/interventions/${id}/statut`, { statut });
            setMessage(`Statut mis à jour vers "${statut}".`);
            await loadMissions();
        } catch (err) {
            setError(err.response?.data?.message || 'Transition refusée');
        }
    }

    return (
        <div>
            <div className="page-header">
                <h1>Mes missions terrain</h1>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {message && <div className="alert-success">{message}</div>}

            {missions.length === 0 ? (
                <div className="card"><p className="subtext">Aucune mission affectée pour le moment.</p></div>
            ) : (
                missions.map((m) => (
                    <div key={m._id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                            <div>
                                <h3 style={{ margin: '0 0 4px' }}>{m.titre}</h3>
                                <div className="subtext">
                                    {m.site?.nom} · {m.secteur?.code} · {new Date(m.dateCreation).toLocaleString()}
                                </div>
                            </div>
                            <span className={`badge st-${m.statut}`}>{m.statut}</span>
                        </div>

                        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                            {m.statut === 'affectee' && (
                                <button className="btn-primary" onClick={() => changeStatut(m._id, 'en_cours')}>
                                    Démarrer la mission
                                </button>
                            )}
                            {m.statut === 'en_cours' && (
                                <button className="btn-teal" onClick={() => changeStatut(m._id, 'terminee')}>
                                    Clôturer la mission
                                </button>
                            )}
                            <Link to={`/interventions/${m._id}`} className="btn-outline btn-link">
                                Détail & Journal
                            </Link>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

export default TechMissionsPage;