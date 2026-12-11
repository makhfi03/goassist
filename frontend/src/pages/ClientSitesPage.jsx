import { useState, useEffect } from 'react';
import api from '../api/axios';
import LeafletMap from '../components/LeafletMap';

const ClientSitesPage = () => {
    const [sites, setSites] = useState([]);
    const [secteursActifs, setSecteursActifs] = useState([]);
    const [nom, setNom] = useState('');
    const [adresse, setAdresse] = useState('');
    const [secteur, setSecteur] = useState('');
    const [coords, setCoords] = useState([-7.5898, 33.5731]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const loadData = async () => {
        const [resSites, resSec] = await Promise.all([
            api.get('/sites'),
            api.get('/secteurs?actif=true'),
        ]);
        setSites(resSites.data.sites);
        setSecteursActifs(resSec.data.secteurs);
        if (!secteur && resSec.data.secteurs.length > 0) {
            setSecteur(resSec.data.secteurs[0]._id);
        }
    }

    useEffect(() => {
        loadData().catch(() => setError('Erreur chargement des sites'));
    }, []);

    const resetForm = () => {
        setEditingId(null);
        setNom('');
        setAdresse('');
        setCoords([-7.5898, 33.5731]);
    }

    const startEdit = (site) => {
        setEditingId(site._id);
        setNom(site.nom);
        setAdresse(site.adresse);
        setSecteur(site.secteur?._id || '');
        setCoords(site.localisation.coordinates);
        setMessage('');
        setError('');
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            if (editingId) {
                await api.patch(`/sites/${editingId}`, {
                    nom,
                    adresse,
                    secteur,
                    localisation: { type: 'Point', coordinates: coords },
                });
                setMessage('Site modifié avec succès');
            } else {
                await api.post('/sites', {
                    nom,
                    adresse,
                    secteur,
                    localisation: { type: 'Point', coordinates: coords },
                });
                setMessage('Site créé avec succès');
            }
            resetForm();
            await loadData();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la sauvegarde');
        }
    }

    return (
        <div>
            <div className="page-header">
                <h1>Mes sites & secteurs</h1>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {message && <div className="alert-success">{message}</div>}

            <div className="grid-2">
                <form onSubmit={handleSubmit} className="card">
                    <h3 style={{ marginTop: 0 }}>{editingId ? 'Modifier le site' : 'Créer un site localisé'}</h3>

                    <label>
                        Nom du site
                        <input value={nom} onChange={(e) => setNom(e.target.value)} required />
                    </label>
                    <label>
                        Adresse
                        <input value={adresse} onChange={(e) => setAdresse(e.target.value)} required />
                    </label>
                    <label>
                        Secteur actif
                        <select value={secteur} onChange={(e) => setSecteur(e.target.value)} required>
                            {secteursActifs.map((s) => (
                                <option key={s._id} value={s._id}>{s.code} - {s.libelle}</option>
                            ))}
                        </select>
                    </label>
                    <p className="subtext" style={{ marginBottom: 12 }}>
                        Point GeoJSON sélectionné : <strong>[{coords[0]}, {coords[1]}]</strong>
                    </p>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button type="submit" className="btn-primary">
                            {editingId ? 'Enregistrer' : 'Créer le site'}
                        </button>
                        {editingId && (
                            <button type="button" className="btn-outline" onClick={resetForm}>Annuler</button>
                        )}
                    </div>
                </form>

                <div className="card">
                    <h3 style={{ marginTop: 0 }}>Cliquez sur la carte pour placer le site</h3>
                    <LeafletMap
                        center={[coords[1], coords[0]]}
                        markers={[{ lat: coords[1], lng: coords[0], label: nom || 'Nouveau site' }]}
                        onSelectPosition={(newCoords) => setCoords(newCoords)}
                    />
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginTop: 0 }}>Liste de mes sites ({sites.length})</h3>
                {sites.map((s) => (
                    <div key={s._id} className="row-item">
                        <div>
                            <strong>{s.nom}</strong> — {s.adresse}
                            <div className="subtext">
                                Secteur : {s.secteur?.code} · GeoJSON : [{s.localisation.coordinates.join(', ')}]
                            </div>
                        </div>
                        <button className="btn-outline" onClick={() => startEdit(s)}>Modifier</button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ClientSitesPage;