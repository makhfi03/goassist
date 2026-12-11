import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LeafletMap from '../components/LeafletMap';

const TechProximitePage = () => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const [rayon, setRayon] = useState(15);
    const [demandes, setDemandes] = useState([]);
    const [manualMode, setManualMode] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const coords = user?.localisation?.coordinates || [-7.5898, 33.5731];

    const savePosition = async (newCoords) => {
        setError('');
        setMessage('');
        try {
            const res = await api.patch('/techniciens/me/position', {
                localisation: { type: 'Point', coordinates: newCoords },
            });
            setUser(res.data.user);
            setManualMode(false);
            setMessage('Position enregistrée avec succès.');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur position');
        }
    }

    const handleGps = () => {
        setError('');
        if (!navigator.geolocation) {
            setManualMode(true);
            setError('Géolocalisation non supportée. Cliquez sur la carte.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => savePosition([pos.coords.longitude, pos.coords.latitude]),
            () => {
                setManualMode(true);
                setError('Refus GPS du navigateur : cliquez directement sur la carte pour choisir votre position.');
            }
        );
    }

    const handleSearch = async () => {
        setError('');
        setMessage('');
        setLoading(true);
        try {
            const res = await api.get(`/interventions/proches?rayon=${rayon}`);
            setDemandes(res.data.interventions);
            if (res.data.interventions.length === 0) {
                setMessage('Aucune intervention disponible dans ce rayon.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de recherche');
        } finally {
            setLoading(false);
        }
    }

    const handleTake = async (id) => {
        setError('');
        try {
            await api.patch(`/interventions/${id}/prise-en-charge`, { rayon: Number(rayon) });
            navigate('/technicien/missions');
        } catch (err) {
            setError(err.response?.data?.message || 'Impossible de prendre cette demande');
        }
    }

    const mapMarkers = [
        { lat: coords[1], lng: coords[0], label: 'Ma position' },
        ...demandes.map((d, i) => ({
            lat: d.localisation.coordinates[1],
            lng: d.localisation.coordinates[0],
            label: `#${i + 1} · ${d.titre} (${d.distanceKm} km)`,
        })),
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Demandes disponibles à proximité</h1>
                    <p className="subtext">Jusqu'à 5 interventions ouvertes triées par distance (0,1 à 50 km).</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn-outline" onClick={() => setManualMode(!manualMode)}>
                        {manualMode ? 'Annuler saisie carte' : 'Saisir sur carte'}
                    </button>
                    <button className="btn-primary" onClick={handleGps}>Actualiser GPS</button>
                </div>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {message && <div className="alert-success">{message}</div>}
            {manualMode && (
                <div className="alert-warn">Cliquez sur la carte à droite pour enregistrer votre position manuellement.</div>
            )}

            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <label style={{ margin: 0, flex: 1 }}>
                    Rayon de recherche : <strong>{rayon} km</strong>
                    <input
                        type="range"
                        min="0.1"
                        max="50"
                        step="0.5"
                        value={rayon}
                        onChange={(e) => setRayon(e.target.value)}
                    />
                </label>
                <button className="btn-teal" onClick={handleSearch} disabled={loading}>
                    {loading ? 'Recherche...' : 'Rechercher'}
                </button>
            </div>

            <div className="grid-2">
                <div>
                    {demandes.map((d, index) => (
                        <div key={d._id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                <span className="badge st-affectee">#{index + 1} · {d.distanceKm} km</span>
                                <span className="badge st-a_prendre_en_charge">À prendre en charge</span>
                            </div>
                            <h3 style={{ margin: '6px 0' }}>{d.titre}</h3>
                            <p className="subtext" style={{ marginBottom: 12 }}>
                                Site : {d.site} · Secteur : {d.secteur}
                            </p>
                            <button className="btn-primary" onClick={() => handleTake(d._id)}>
                                Prendre en charge
                            </button>
                        </div>
                    ))}
                </div>

                <div className="card">
                    <h3 style={{ marginTop: 0 }}>Carte ($geoNear · Rayon {rayon} km)</h3>
                    <LeafletMap
                        center={[coords[1], coords[0]]}
                        height="420px"
                        radiusKm={Number(rayon)}
                        markers={mapMarkers}
                        onSelectPosition={manualMode ? savePosition : null}
                    />
                </div>
            </div>
        </div>
    );
}

export default TechProximitePage;