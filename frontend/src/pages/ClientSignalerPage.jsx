import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import LeafletMap from '../components/LeafletMap';

const ClientSignalerPage = () => {
    const [sites, setSites] = useState([]);
    const [siteId, setSiteId] = useState('');
    const [titre, setTitre] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        api.get('/sites').then((res) => {
            const actifs = res.data.sites.filter((s) => s.secteur?.actif);
            setSites(actifs);
            if (actifs.length > 0) setSiteId(actifs[0]._id);
        });
    }, []);

    const selectedSite = sites.find((s) => s._id === siteId);
    const coords = selectedSite?.localisation?.coordinates;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await api.post('/interventions', { titre, description, site: siteId });
            navigate('/client/tableau-de-bord');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors du signalement');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Signaler une panne</h1>
                    <p className="subtext">Sélectionnez un de vos sites en secteur actif.</p>
                </div>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <div className="grid-2">
                <form onSubmit={handleSubmit} className="card">
                    <label>
                        Site autorisé (secteurs actifs uniquement)
                        <select value={siteId} onChange={(e) => setSiteId(e.target.value)} required>
                            {sites.map((s) => (
                                <option key={s._id} value={s._id}>
                                    {s.nom} — {s.secteur?.libelle} ({s.secteur?.code})
                                </option>
                            ))}
                        </select>
                    </label>

                    {selectedSite && (
                        <div className="alert-success">
                            Secteur actif : {selectedSite.secteur?.code} · GeoJSON [{coords[0]}, {coords[1]}]
                        </div>
                    )}

                    <label>
                        Titre de la panne
                        <input value={titre} onChange={(e) => setTitre(e.target.value)} required />
                    </label>

                    <label>
                        Description détaillée
                        <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
                    </label>

                    <button type="submit" className="btn-primary" disabled={submitting || !siteId}>
                        {submitting ? 'Envoi...' : 'Créer le signalement'}
                    </button>
                </form>

                <div className="card">
                    <h3 style={{ marginTop: 0 }}>Localisation du site sélectionné</h3>
                    {coords ? (
                        <LeafletMap
                            center={[coords[1], coords[0]]}
                            zoom={14}
                            markers={[{ lat: coords[1], lng: coords[0], label: selectedSite.nom }]}
                        />
                    ) : (
                        <p className="subtext">Aucun site en secteur actif disponible.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ClientSignalerPage;