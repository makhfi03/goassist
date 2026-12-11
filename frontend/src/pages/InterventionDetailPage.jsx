import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import LeafletMap from '../components/LeafletMap';

const InterventionDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [intervention, setIntervention] = useState(null);
    const [texte, setTexte] = useState('');
    const [error, setError] = useState('');

    const loadDetail = async () => {
        try {
            const res = await api.get(`/interventions/${id}`);
            setIntervention(res.data.intervention);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur chargement');
        }
    }

    useEffect(() => {
        loadDetail();
    }, [id]);

    const handleAddNote = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await api.post(`/interventions/${id}/notes`, { texte });
            setIntervention(res.data.intervention);
            setTexte('');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur ajout note');
        }
    }

    if (!intervention) return <p>{error || 'Chargement...'}</p>;

    const coords = intervention.localisation.coordinates;

    return (
        <div>
            <button className="btn-outline" style={{ marginBottom: 14 }} onClick={() => navigate(-1)}>
                ← Retour
            </button>

            <div className="page-header">
                <div>
                    <h1>{intervention.titre}</h1>
                    <p className="subtext">
                        Site : {intervention.site?.nom} · Secteur : {intervention.secteur?.code} ·
                        Créée le {new Date(intervention.dateCreation).toLocaleString()}
                    </p>
                </div>
                <span className={`badge st-${intervention.statut}`}>{intervention.statut}</span>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <div className="grid-2">
                <div>
                    <div className="card">
                        <h3 style={{ marginTop: 0 }}>Description de la panne</h3>
                        <p>{intervention.description}</p>
                        <p className="subtext">
                            Client : {intervention.client?.nom} · Technicien :{' '}
                            {intervention.technicien?.nom || 'Non assigné'}
                        </p>
                    </div>

                    <div className="card">
                        <h3 style={{ marginTop: 0 }}>Journal des observations (1 à 1 000 car.)</h3>
                        {intervention.notes.length === 0 ? (
                            <p className="subtext">Aucune note pour l'instant.</p>
                        ) : (
                            intervention.notes.map((n) => (
                                <div key={n._id} className="row-item" style={{ display: 'block' }}>
                                    <strong>{n.auteur?.nom} ({n.auteur?.role})</strong>{' '}
                                    <span className="subtext">· {new Date(n.date).toLocaleString()}</span>
                                    <p style={{ margin: '4px 0 0' }}>{n.texte}</p>
                                </div>
                            ))
                        )}

                        {intervention.statut !== 'terminee' && (
                            <form onSubmit={handleAddNote} style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                                <input
                                    value={texte}
                                    onChange={(e) => setTexte(e.target.value)}
                                    placeholder="Ajouter une observation..."
                                    maxLength={1000}
                                    required
                                />
                                <button type="submit" className="btn-primary">Publier</button>
                            </form>
                        )}
                    </div>
                </div>

                <div>
                    <div className="card">
                        <h3 style={{ marginTop: 0 }}>Localisation GeoJSON</h3>
                        <LeafletMap
                            center={[coords[1], coords[0]]}
                            height="240px"
                            markers={[{ lat: coords[1], lng: coords[0], label: `[${coords[0]}, ${coords[1]}]` }]}
                        />
                    </div>

                    <div className="card">
                        <h3 style={{ marginTop: 0 }}>Historique des statuts (US12)</h3>
                        {intervention.historique.map((h, i) => (
                            <div key={i} className="row-item">
                                <span className={`badge st-${h.statut}`}>{h.statut}</span>
                                <div className="subtext">
                                    {h.acteur?.nom} ({h.acteur?.role}) · {new Date(h.date).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default InterventionDetailPage;