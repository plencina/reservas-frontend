const API_URL = import.meta.env.VITE_API_URL;
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;

function getToken() {
    return localStorage.getItem('staff-token');
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
    if (!API_URL || !CLIENT_ID) throw new Error('Error obteniendo variables de entorno')
    const token = getToken();
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'X-Client-ID': CLIENT_ID,
        ...options.headers,
    };

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    })

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        if (data.error === 'Token inválido o expirado') window.location.href = "/login?token=expired"
        throw new Error(data.message || data.error || 'Error en la petición');
    }
    return data;
}