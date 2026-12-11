import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Sidebar = () => {
    const { user, setUser, logout } = useAuth();
    const navigate = useNavigate();

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    const toggleDispo = async () => {
        try {
            const res = await api.patch('/techniciens/me/disponibilite', {
                disponibilite: !user.disponibilite,
            });
            setUser(res.data.user);
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur disponibilité');
        }
    }

    return (
        <aside className="sidebar">
            <div>
                <div className="brand">
                    <span>GeoAssist</span>
                    <span className={`role-badge ${user.role === 'client' ? 'role-client' : 'role-tech'}`}>
                        {user.role === 'client' ? 'CLIENT' : 'TECH'}
                    </span>
                </div>

                {user.role === 'technicien' && (
                    <div className="side-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong>{user.disponibilite ? 'Disponible' : 'Indisponible'}</strong>
                            <button onClick={toggleDispo} className={user.disponibilite ? 'btn-teal' : 'btn-outline'}>
                                {user.disponibilite ? 'ON' : 'OFF'}
                            </button>
                        </div>
                        <p style={{ margin: '8px 0 0', color: '#94a3b8' }}>
                            Pos :{' '}
                            {user.localisation?.coordinates
                                ? `[${user.localisation.coordinates.join(', ')}]`
                                : 'Non définie'}
                        </p>
                        {user.positionUpdatedAt && (
                            <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>
                                MAJ : {new Date(user.positionUpdatedAt).toLocaleString()}
                            </p>
                        )}
                    </div>
                )}

                <nav className="side-nav">
                    {user.role === 'client' ? (
                        <>
                            <NavLink to="/client/tableau-de-bord" className="side-link">Tableau de bord</NavLink>
                            <NavLink to="/client/signaler" className="side-link">Signaler une panne</NavLink>
                            <NavLink to="/client/sites" className="side-link">Mes sites & secteurs</NavLink>
                        </>
                    ) : (
                        <>
                            <NavLink to="/technicien/proximite" className="side-link">Demandes proches</NavLink>
                            <NavLink to="/technicien/missions" className="side-link">Mes missions</NavLink>
                        </>
                    )}
                </nav>
            </div>

            <div className="side-user">
                <strong>{user.nom}</strong>
                <p>{user.email}</p>
                <button onClick={handleLogout} className="btn-dark-outline">
                    Se déconnecter
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;