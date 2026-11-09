import { useState, useEffect } from 'react';
import { useSearchParams } from "react-router-dom";
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useToast } from '../hooks/useToast';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams, _] = useSearchParams()
    const { addToast } = useToast()

    useEffect(() => {
        scrollTo({ top: 0, behavior: 'smooth' })
        const tokenExpired = searchParams.get("token")
        if (tokenExpired) addToast('Token inválido o expirado, iniciar sesión')
    }, [])

    const handleLogin = async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await apiFetch('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password }),
            });

            if (data.success && data.token) {
                // guardar datos en local storage
                localStorage.setItem('staff-token', data.token);
                localStorage.setItem('staff', JSON.stringify(data.staff));
                navigate('/dashboard');
            } else {
                setError(data.message || 'Credenciales inválidas');
            }
        } catch (err: any) {
            setError(err.message || 'Error de conexión');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='container responsive'>
            <div className='card form m-center'>
                <h3 className='text-center'>Hermes</h3>
                <p className="text-center padding-0">Iniciar sesión como personal</p>
                <p>Usuario</p>
                <input
                    type="text"
                    placeholder="barbero-leonardo"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoComplete="username"
                />
                <p>Contraseña</p>
                <input
                    type="password"
                    placeholder="******************"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                />
                {error && <p>{error}</p>}
                <button
                    onClick={handleLogin}
                    disabled={isLoading}>
                    {isLoading ? 'Ingresando' : 'Ingresar'}
                </button>
            </div >
        </div>
    );
}