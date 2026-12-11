import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const ClientDashboardPage = () => {
    const [stats, setStats] = useState([]);
    const [interventions, setInterventions] = useState([]);
    const [secteurs, setSecteurs] = useState([]);
    const [dateDebut, setDateDebut] = useState('');
    const [dateFin, setDateFin] = useState('');
    const [filtreStatut, setFiltreStatut] = useState('');
    const [filtreSecteur, setFiltreSecteur] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/secteurs').then((res) => setSecteurs(res.data.secteurs)).catch(() => { });
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const params = {};
                if (dateDebut) params.dateDebut = dateDebut;
                if (dateFin) params.dateFin = dateFin;
                const res = await api.get('/statistiques/secteurs', { params });
                setStats(res.data.statistiques);
            } catch (err) {
                setError(err.response?.data?.message || 'Erreur chargement statistiques');
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, [dateDebut, dateFin]);

    useEffect(() => {
        const fetchInterventions = async () => {
            try {
                const params = {};
                if (filtreStatut) params.statut = filtreStatut;
                if (filtreSecteur) params.secteur = filtreSecteur;
                const res = await api.get('/interventions', { params });
                setInterventions(res.data.interventions);
            } catch (err) {
                setError(err.response?.data?.message || 'Erreur chargement signalements');
            }
        }
        fetchInterventions();
    }, [filtreStatut, filtreSecteur]);

    const totalAll = stats.reduce((acc, s) => acc + s.totalInterventions, 0);
    const totalTerminees = stats.reduce((acc, s) => acc + s.interventionsTerminees, 0);

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Tableau de bord par secteur</h1>
                    <p className="subtext">Suivez vos signalements et délais moyens de résolution.</p>
                </div>
                <Link to="/client/signaler" className="btn-primary btn-link">+ Signaler une panne</Link>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <div className="card" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'end' }}>
                <label style={{ margin: 0, flex: 1 }}>
                    Date début
                    <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
                </label>
                <label style={{ margin: 0, flex: 1 }}>
                    Date fin
                    <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
                </label>
                <button className="btn-outline" onClick={() => { setDateDebut(''); setDateFin(''); }}>
                    Réinitialiser
                </button>
            </div>

            <div className="grid-4">
                <div className="kpi-card">
                    <div className="kpi-title">Total interventions</div>
                    <div className="kpi-value">{totalAll}</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-title">Terminées</div>
                    <div className="kpi-value">{totalTerminees}</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-title">Ouvertes / En cours</div>
                    <div className="kpi-value">{totalAll - totalTerminees}</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-title">Secteurs concernés</div>
                    <div className="kpi-value">{stats.length}</div>
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginTop: 0 }}>Statistiques par secteur</h3>
                {loading ? (
                    <p>Chargement...</p>
                ) : stats.length === 0 ? (
                    <p className="subtext">Aucune intervention sur cette période.</p>
                ) : (
                    stats.map((s) => (
                        <div key={s.secteurId} className="row-item">
                            <div>
                                <strong>{s.code} · {s.libelle}</strong>{' '}
                                <span className="badge" style={{ background: s.actif ? '#dcfce7' : '#e2e8f0' }}>
                                    {s.actif ? 'Actif' : 'Inactif'}
                                </span>
                            </div>
                            <div style={{ fontSize: 13 }}>
                                Total : <strong>{s.totalInterventions}</strong> · Terminées :{' '}
                                <strong>{s.interventionsTerminees}</strong> · Délai moyen :{' '}
                                <strong>{s.delaiMoyenMinutes !== null ? `${s.delaiMoyenMinutes} min` : 'Non renseignée'}</strong>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="card">
                <div className="page-header" style={{ marginBottom: 12 }}>
                    <h3 style={{ margin: 0 }}>Mes signalements</h3>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <select value={filtreSecteur} onChange={(e) => setFiltreSecteur(e.target.value)}>
                            <option value="">Secteur : Tous</option>
                            {secteurs.map((sec) => (
                                <option key={sec._id} value={sec._id}>{sec.code} - {sec.libelle}</option>
                            ))}
                        </select>
                        <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
                            <option value="">Statut : Tous</option>
                            <option value="a_prendre_en_charge">À prendre en charge</option>
                            <option value="affectee">Affectée</option>
                            <option value="en_cours">En cours</option>
                            <option value="terminee">Terminée</option>
                        </select>
                    </div>
                </div>

                {interventions.length === 0 ? (
                    <p className="subtext">Aucun signalement trouvé.</p>
                ) : (
                    interventions.map((item) => (
                        <div key={item._id} className="row-item">
                            <div>
                                <strong>{item.titre}</strong>
                                <div className="subtext">
                                    {item.site?.nom} · {item.secteur?.code} · {new Date(item.dateCreation).toLocaleString()}
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span className={`badge st-${item.statut}`}>{item.statut}</span>
                                <Link to={`/interventions/${item._id}`} className="btn-outline btn-link">Détail</Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default ClientDashboardPage;