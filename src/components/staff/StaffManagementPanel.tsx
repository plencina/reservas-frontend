import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { type Staff, type Service } from '../../types';

interface Payload {
    name: string,
    username: string,
    role: string,
    servicesProvided: Service[],
}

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
        return <div className={"container"}>Cargando personal...</div>;
    }

    return (
        <>
            <div className='responsive-column'>
                <h2>Gestión de Personal</h2>
                <button
                    onClick={() => setShowForm(true)}
                >
                    + Nuevo personal
                </button>
            </div>
            {
                showForm && (<>

                    <div className='card client-form responsive'>
                        <h3>Crear cuenta</h3>
                        <p>Nombre completo</p>
                        <input
                            placeholder="Rebecca Purple"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                        <p>Usuario</p>
                        <input
                            placeholder="rebeccap"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            required
                        />
                        <p>Contraseña</p>
                        <input
                            type="password"
                            placeholder={editingId ? 'Nueva contraseña (opcional)' : '************'}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required={!editingId}
                        />
                        <p>Rol</p>
                        <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                        >
                            <option value="empleado">Empleado</option>
                            <option value="admin">Administrador</option>
                        </select>

                        <p>Servicios que realiza:</p>
                        {services.map((service) => (
                            <div key={service._id} className="flex-between gap05">
                                <input
                                    className='checkbox'
                                    type="checkbox"
                                    checked={form.servicesProvided.includes(service._id)}
                                    onChange={() => toggleService(service._id)}
                                />
                                <p className="t-left">{service.name}</p>
                            </div>
                        ))}
                        <div className="flex-center padding-t-1">
                            <button onClick={handleSubmit}>
                                {editingId ? 'Guardar cambios' : 'Crear personal'}
                            </button>
                            <button onClick={resetForm}>
                                Cancelar
                            </button>
                        </div>
                    </div>
                </>)
            }

            <div className="grid">
                {staffList.map((staff) => (
                    <div key={staff._id} className="card">
                        <h3>{staff.name} </h3>
                        <div>
                            <p>Usuario: @{staff.username}</p>
                            <p>Rol: {staff.role}</p>
                            <p>{!staff.servicesProvided?.length ? "Sin servicios" : "Servicios"} habilitados</p>
                            {
                                staff.servicesProvided?.map((s: any) => (
                                    <p key={s._id || s}># {s.name || s}</p>
                                ))
                            }
                        </div>

                        <div className="flex-center padding-t-1">
                            <button onClick={() => startEdit(staff)}>
                                Editar
                            </button>
                            <button onClick={() => handleDelete(staff._id)}>
                                Eliminar
                            </button>
                        </div>
                    </div >
                ))
                }
            </div >
        </>);
}