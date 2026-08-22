import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useNavStore } from '../store/navStore';
import Button from '../components/ui/Button';
import styles from './Login.module.css'; // o el path que uses

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { setData } = useNavStore();

    useEffect(() => {
        setData({
            logo: true,
            title: 'Staff - The Salon',
            description: 'Iniciar sesión como personal',
        });
    }, [setData]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await apiFetch('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password }),
            });

            if (data.success && data.token) {
                // Guardamos el token y la info del staff
                localStorage.setItem('staff-token', data.token);
                localStorage.setItem('staff', JSON.stringify(data.staff));

                navigate('/dashboard');
            } else {
                setError(data.message || 'Credenciales inválidas');
            }
        } catch (err: any) {
            setError(err.message || 'Error de conexión');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1>Staff - The Salon</h1>
                <p>Iniciar sesión como personal</p>

                <form onSubmit={handleLogin}>
                    <input
                        className={styles.input}
                        type="text"
                        placeholder="Usuario"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        autoComplete="username"
                    />

                    <input
                        className={styles.input}
                        type="password"
                        placeholder="Contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />

                    {error && <p className={styles.error}>{error}</p>}

                    <Button
                        type={2}
                        disabled={loading}
                        onClick={() => { }} // el submit lo maneja el form
                    >
                        {loading ? 'Ingresando...' : 'Ingresar'}
                    </Button>
                </form>
            </div>
        </div>
    );
}