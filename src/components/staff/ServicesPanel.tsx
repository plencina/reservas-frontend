import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { type Service } from '../../types';
import Button from '../ui/Button';
import styles from './ServicesPanel.module.css';

interface Props {
    currentStaff: any;
}

export default function ServicesPanel({ currentStaff }: Props) {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        duration: '45',
    });

    const { addToast } = useToast();
    const isAdmin = currentStaff?.role === 'admin';

    const loadServices = async () => {
        try {
            setLoading(true);
            const data = await apiFetch('/api/services');
            setServices(data);
        } catch (error: any) {
            addToast(error.message || 'Error al cargar servicios', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadServices();
    }, []);

    const resetForm = () => {
        setForm({ name: '', description: '', price: '', duration: '45' });
        setEditingId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.name || !form.price || !form.duration) {
            addToast('Completá los campos obligatorios', 'error');
            return;
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim() || undefined,
            price: Number(form.price),
            duration: Number(form.duration),
        };

        try {
            if (editingId) {
                await apiFetch(`/api/services/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
                addToast('Servicio actualizado', 'success');
            } else {
                await apiFetch('/api/services', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
                addToast('Servicio creado', 'success');
            }

            resetForm();
            loadServices();
        } catch (error: any) {
            addToast(error.message || 'Error al guardar', 'error');
        }
    };

    const startEdit = (service: Service) => {
        setForm({
            name: service.name,
            description: service.description || '',
            price: String(service.price),
            duration: String(service.duration),
        });
        setEditingId(service._id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Eliminar este servicio?')) return;

        try {
            await apiFetch(`/api/services/${id}`, { method: 'DELETE' });
            addToast('Servicio eliminado', 'success');
            loadServices();
        } catch (error: any) {
            addToast(error.message || 'Error al eliminar', 'error');
        }
    };

    if (loading) {
        return <div className={styles.container}>Cargando servicios...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Servicios</h2>
                {isAdmin && (
                    <Button type={2} disabled={false} onClick={() => setShowForm(true)}>
                        + Nuevo servicio
                    </Button>
                )}
            </div>

            {showForm && isAdmin && (
                <form className={styles.form} onSubmit={handleSubmit}>
                    <input
                        className={styles.input}
                        placeholder="Nombre del servicio"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />
                    <input
                        className={styles.input}
                        placeholder="Descripción (opcional)"
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                    <input
                        className={styles.input}
                        type="number"
                        placeholder="Precio"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        required
                    />
                    <input
                        className={styles.input}
                        type="number"
                        placeholder="Duración (minutos)"
                        value={form.duration}
                        onChange={(e) => setForm({ ...form, duration: e.target.value })}
                        required
                    />

                    <div className={styles.formActions}>
                        <Button type={2} disabled={false} onClick={() => { }}>
                            {editingId ? 'Guardar cambios' : 'Crear servicio'}
                        </Button>
                        <Button type={3} disabled={false} onClick={resetForm}>
                            Cancelar
                        </Button>
                    </div>
                </form>
            )}

            <div className={styles.list}>
                {services.map((service) => (
                    <div key={service._id} className={styles.card}>
                        <div className={styles.info}>
                            <strong>{service.name}</strong>
                            {service.description && <p>{service.description}</p>}
                            <span>${service.price} — {service.duration} min</span>
                        </div>

                        {isAdmin && (
                            <div className={styles.actions}>
                                <Button type={2} disabled={false} onClick={() => startEdit(service)}>
                                    Editar
                                </Button>
                                <Button type={3} disabled={false} onClick={() => handleDelete(service._id)}>
                                    Eliminar
                                </Button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}