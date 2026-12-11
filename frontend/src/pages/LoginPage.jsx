import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await login(email, motDePasse);
            navigate(user.role === 'client' ? '/client/tableau-de-bord' : '/technicien/proximite');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de connexion');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="login-split">
            <div className="login-left">
                <div className="brand">GeoAssist</div>
                <h1>Interventions techniques de proximité, pilotées par la carte.</h1>
            </div>

            <div className="login-right">
                <form onSubmit={handleSubmit} className="login-card">
                    <h2 style={{ marginTop: 0 }}>Connexion</h2>
                    <p className="subtext" style={{ marginBottom: 18 }}>
                        Accédez à votre espace Client ou Technicien.
                    </p>

                    {error && <div className="alert-error">{error}</div>}

                    <label>
                        Adresse e-mail
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="client1@geoassist.ma"
                            required
                        />
                    </label>

                    <label>
                        Mot de passe
                        <input
                            type="password"
                            value={motDePasse}
                            onChange={(e) => setMotDePasse(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </label>

                    <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={submitting}>
                        {submitting ? 'Connexion...' : 'Se connecter'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;