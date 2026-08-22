import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { type Staff, type Service } from '../../types';
import Button from '../ui/Button';
import styles from './StaffManagementPanel.module.css';

export default function StaffManagementPanel() {
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: '',
        username: '',
        password: '',
        role: 'empleado',
        servicesProvided: [] as string[],
    });

    const { addToast } = useToast();

    const loadData = async () => {
        try {
            setLoading(true);
            const [staffData, servicesData] = await Promise.all([
                apiFetch('/api/staff'),
                apiFetch('/api/services'),
            ]);
            setStaffList(staffData);
            setServices(servicesData);
        } catch (error: any) {
            addToast(error.message || 'Error al cargar datos', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const resetForm = () => {
        setForm({
            name: '',
            username: '',
            password: '',
            role: 'empleado',
            servicesProvided: [],
        });
        setEditingId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.name || !form.username || (!editingId && !form.password)) {
            addToast('Completá los campos obligatorios', 'error');
            return;
        }

        const payload: any = {
            name: form.name.trim(),
            username: form.username.trim(),
            role: form.role,
            servicesProvided: form.servicesProvided,
        };

        if (form.password) {
            payload.password = form.password;
        }

        try {
            if (editingId) {
                await apiFetch(`/api/staff/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
                addToast('Personal actualizado', 'success');
            } else {
                await apiFetch('/api/staff', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
                addToast('Personal creado', 'success');
            }

            resetForm();
            loadData();
        } catch (error: any) {
            addToast(error.message || 'Error al guardar', 'error');
        }
    };

    const startEdit = (staff: Staff) => {
        setForm({
            name: staff.name,
            username: staff.username || '',
            password: '',
            role: staff.role,
            servicesProvided: staff.servicesProvided?.map((s: any) => s._id || s) || [],
        });
        setEditingId(staff._id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Eliminar este miembro del personal?')) return;

        try {
            await apiFetch(`/api/staff/${id}`, { method: 'DELETE' });
            addToast('Personal eliminado', 'success');
            loadData();
        } catch (error: any) {
            addToast(error.message || 'Error al eliminar', 'error');
        }
    };

    const toggleService = (serviceId: string) => {
        setForm((prev) => {
            const exists = prev.servicesProvided.includes(serviceId);
            return {
                ...prev,
                servicesProvided: exists
                    ? prev.servicesProvided.filter((id) => id !== serviceId)
                    : [...prev.servicesProvided, serviceId],
            };
        });
    };

    if (loading) {
        return <div className={styles.container}>Cargando personal...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Gestión de Personal</h2>
                <Button type={2} disabled={false} onClick={() => setShowForm(true)}>
                    + Nuevo personal
                </Button>
            </div>

            {showForm && (
                <form className={styles.form} onSubmit={handleSubmit}>
                    <input
                        className={styles.input}
                        placeholder="Nombre completo"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />
                    <input
                        className={styles.input}
                        placeholder="Usuario"
                        value={form.username}
                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                        required
                    />
                    <input
                        className={styles.input}
                        type="password"
                        placeholder={editingId ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required={!editingId}
                    />

                    <select
                        className={styles.input}
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                    >
                        <option value="empleado">Empleado</option>
                        <option value="admin">Administrador</option>
                    </select>

                    <div className={styles.services}>
                        <p>Servicios que realiza:</p>
                        {services.map((service) => (
                            <label key={service._id} className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={form.servicesProvided.includes(service._id)}
                                    onChange={() => toggleService(service._id)}
                                />
                                {service.name}
                            </label>
                        ))}
                    </div>

                    <div className={styles.formActions}>
                        <Button type={2} disabled={false} onClick={() => { }}>
                            {editingId ? 'Guardar cambios' : 'Crear personal'}
                        </Button>
                        <Button type={3} disabled={false} onClick={resetForm}>
                            Cancelar
                        </Button>
                    </div>
                </form>
            )}

            <div className={styles.list}>
                {staffList.map((staff) => (
                    <div key={staff._id} className={styles.card}>
                        <div className={styles.info}>
                            <strong>{staff.name}</strong>
                            <span>@{staff.username}</span>
                            <span className={styles.role}>{staff.role}</span>
                            <div className={styles.servicesList}>
                                {staff.servicesProvided?.map((s: any) => (
                                    <span key={s._id || s} className={styles.tag}>
                                        {s.name || s}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className={styles.actions}>
                            <Button type={2} disabled={false} onClick={() => startEdit(staff)}>
                                Editar
                            </Button>
                            <Button type={3} disabled={false} onClick={() => handleDelete(staff._id)}>
                                Eliminar
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}