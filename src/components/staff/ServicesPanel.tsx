import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { type Service } from '../../types';
import { useConfirmationStore } from '../../store/confirmationStore';
import Loading from '../ui/Loading';
import Changes from '../ui/Changes';

interface Props {
    currentStaff: any;
}

export default function ServicesPanel({ currentStaff }: Props) {
    const [changes, setChanges] = useState(false)
    const { addToast } = useToast();
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        duration: '45',
    });

    const isAdmin = currentStaff?.role === 'admin';

    const loadServices = async () => {
        try {
            setIsLoading(true);
            const data = await apiFetch('/api/services');
            setServices(data);
        } catch (error: any) {
            addToast(error.message || 'Error al cargar servicios', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadServices();
    }, []);

    const resetForm = () => {
        setForm({ name: '', description: '', price: '', duration: '45' });
        setEditingId(null);
        setShowForm(false);
        setChanges(false)
    };

    const handleSubmit = async () => {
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
            setChanges(false)
            loadServices();
        } catch (error: any) {
            addToast(error.message || 'Error al guardar', 'error');
        }
    };

    const startEdit = (service: Service) => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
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
        useConfirmationStore.getState().open({
            title: "Eliminar servicio",
            message: "¿Estás seguro? Esta acción no se puede deshacer.",
            type: "danger",
            confirmText: "Sí, eliminar",
            onConfirm: async () => remove()
        });
        const remove = async () => {
            try {
                await apiFetch(`/api/services/${id}`, { method: 'DELETE' });
                addToast('Servicio eliminado', 'success');
                loadServices();
            } catch (error: any) {
                addToast(error.message || 'Error al eliminar', 'error');
            }
        }
    };

    const inputEvent = (key: string, value: string) => {
        setForm({ ...form, [key]: value })
        editingId && setChanges(true)
    }

    if (isLoading) {
        return <Loading />;
    }

    return (
        <>
            <div className='responsive-column'>
                <h2 className='padding-b-1'>Servicios</h2>
                {isAdmin && (
                    <button
                        onClick={() => setShowForm(true)}
                    >+ Nuevo servicio</button>
                )}
            </div>

            {showForm && isAdmin && (<div className="card form responsive add-service">
                <h3>Nuevo servicio</h3>
                <p>Nombre o título</p>
                <input
                    placeholder="Corte de pelo clásico"
                    value={form.name}
                    onChange={(e) => inputEvent('name', e.target.value)}
                    required
                />
                <p>Descripción</p>
                <textarea
                    placeholder="Equilibrar la barba para estar más presentable. El servicio se hace con máquina y afeitadora. Incluye espuma y cosméticos."
                    value={form.description}
                    onChange={(e) => inputEvent('description', e.target.value)}
                />
                <p>Precio</p>
                <input
                    type="number"
                    placeholder="10000"
                    value={form.price}
                    onChange={(e) => inputEvent('price', e.target.value)}
                    required
                />
                <p>Duración</p>
                <input
                    type="number"
                    placeholder="Por defecto 45 minutos"
                    value={form.duration}
                    onChange={(e) => inputEvent('duration', e.target.value)}
                    required
                />
                {changes && <p className="changes-text">Hay cambios sin guardar</p>}
                <div className="flex padding-t-1 gap-05">
                    <button
                        onClick={handleSubmit}
                    >{editingId ? 'Guardar cambios' : 'Crear servicio'}
                    </button>
                    <button onClick={resetForm}> Cancelar </button>
                </div>
            </div>)}

            <div className="flex wrap gap-05">
                {services.map((service) => (
                    <div key={service._id} className="card">
                        <h3>{service.name}</h3>
                        {service.description && <p>{service.description}</p>}
                        <div>
                            <h3>${service.price} — {service.duration} min</h3>
                            <div className='flex gap-05 padding-t-1'>
                                {isAdmin && (<>
                                    <button onClick={() => startEdit(service)}
                                    >Editar</button>
                                    <button onClick={() => handleDelete(service._id)}
                                    >Eliminar</button>
                                </>)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}