import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { type Staff, type Service } from '../../types';
import { useConfirmationStore } from '../../store/confirmationStore';
import Loading from '../ui/Loading';

interface Payload {
    name: string,
    username: string,
    role: string,
    servicesProvided: String[],
    password?: string
}

export default function StaffManagementPanel() {
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [changes, setChanges] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: '',
        username: '',
        password: '',
        role: 'staff',
        servicesProvided: [] as string[],
    });

    const { addToast } = useToast();

    const loadData = async () => {
        try {
            setIsLoading(true);
            const [staffData, servicesData] = await Promise.all([
                apiFetch('/api/staff'),
                apiFetch('/api/services'),
            ]);
            setStaffList(staffData);
            setServices(servicesData);
        } catch (error: any) {
            addToast(error.message || 'Error al cargar datos', 'error');
        } finally {
            setIsLoading(false);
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
        setChanges(false)
    };

    const handleSubmit = async () => {

        if (!form.name || !form.username || (!editingId && !form.password)) {
            addToast('Completá los campos obligatorios', 'error');
            return;
        }

        const payload: Payload = {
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
                window.scrollTo({ top: 0, behavior: 'smooth' })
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
        window.scrollTo({ top: 0, behavior: 'smooth' })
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
        useConfirmationStore.getState().open({
            title: "Eliminar miembro del personal",
            message: "¿Estás seguro? Esta acción no se puede deshacer.",
            type: "danger",
            confirmText: "Sí, eliminar",
            onConfirm: async () => repudio()
        });

        const repudio = async () => {
            try {
                await apiFetch(`/api/staff/${id}`, { method: 'DELETE' });
                addToast('Personal eliminado', 'success');
                loadData();
            } catch (error: any) {
                addToast(error.message || 'Error al eliminar', 'error');
            }
        }

    };

    const toggleService = (serviceId: string) => {
        editingId && setChanges(true)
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

    if (isLoading) <Loading />

    const inputEvent = (key: string, value: string) => {
        editingId && setChanges(true)
        setForm({ ...form, [key]: value })
    }

    return (
        <>
            <div className='responsive-column'>
                <h2 className='padding-b-1'>Equipo de trabajo</h2>
                <button
                    onClick={() => setShowForm(true)}
                >
                    + Nuevo personal
                </button>
            </div>
            {
                showForm && (<>

                    <div className='card form'>
                        <h3>Crear cuenta</h3>
                        <p>Nombre completo</p>
                        <input
                            placeholder="Roberto Carlos"
                            value={form.name}
                            onChange={(e) => inputEvent('name', e.target.value)}
                            required
                        />
                        <p>Usuario</p>
                        <input
                            placeholder="rcarlos"
                            value={form.username}
                            onChange={(e) => inputEvent('username', e.target.value)}
                            required
                        />
                        <p>Contraseña</p>
                        <input
                            type="password"
                            placeholder={editingId ? 'Nueva contraseña (opcional)' : '************'}
                            value={form.password}
                            onChange={(e) => inputEvent('password', e.target.value)}
                            required={!editingId}
                        />
                        <p>Rol</p>
                        <select
                            value={form.role}
                            onChange={(e) => inputEvent('role', e.target.value)}
                        >
                            <option value="staff">Staff/empleado</option>
                            <option value="admin">Administrador</option>
                        </select>

                        <p>Servicios que realiza:</p>
                        {services.map((service) => (
                            <div key={service._id} className="flex gap-05">
                                <input
                                    type="checkbox"
                                    checked={form.servicesProvided.includes(service._id)}
                                    onChange={() => toggleService(service._id)}
                                />
                                <p>{service.name}</p>
                            </div>
                        ))}
                        {changes && <p className="changes-text">Hay cambios sin guardar</p>}
                        <div className="flex padding-t-1 gap-05">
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

            <div className="flex wrap gap-05">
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

                        <div className="flex gap-05 padding-t-1">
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