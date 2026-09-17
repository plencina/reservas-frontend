import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuSquareMenu } from 'react-icons/lu';
import AppointmentsPanel from '../components/staff/AppointmentsPanel';
import ServicesPanel from '../components/staff/ServicesPanel';
import StaffManagementPanel from '../components/staff/StaffManagementPanel';
import StaffSchedulePanel from '../components/staff/StaffSchedulePanel';
import StaffConfigPanel from '../components/staff/StaffConfigPanel'

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('appointments')
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [staff, setStaff] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Recuperar datos del staff desde localStorage
        const savedStaff = localStorage.getItem('staff');
        const token = localStorage.getItem('staff-token');

        if (!token || !savedStaff) {
            navigate('/login');
            return;
        }

        try {
            const parsed = JSON.parse(savedStaff);
            setStaff(parsed);
        } catch (error) {
            localStorage.removeItem('staff-token');
            localStorage.removeItem('staff');
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeTab]);

    if (!staff) {
        return (
            <p>Cargando panel...</p>
        );
    }

    const handleLogout = () => {
        localStorage.removeItem('staff-token');
        localStorage.removeItem('staff');
        navigate('/login');
    };

    const changeTab = (tab: 'appointments' | 'services' | 'staff' | 'schedule' | 'config') => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
    };
    const isAdmin = staff.role === 'admin';

    return (
        <div className="flex column container gap-05 padding-b-1">

            <div className={`sidebar ${isSidebarOpen && "open"}`}>
                <LuSquareMenu
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                />
                <button
                    className={`${activeTab === 'appointments' && "active"}`}
                    onClick={() => changeTab('appointments')}
                >
                    Turnos
                </button>
                <button
                    className={`${activeTab === 'services' && "active"}`}
                    onClick={() => changeTab('services')}
                >
                    Servicios
                </button>
                <button
                    className={`${activeTab === 'schedule' && "active"}`}
                    onClick={() => changeTab('schedule')}
                >
                    Horario laboral
                </button>
                <button
                    className={`${activeTab === 'staff' && "active"}`}
                    onClick={() => changeTab('staff')}
                >
                    Personal
                </button>
                <button
                    className={`${activeTab === 'config' && "active"}`}
                    onClick={() => changeTab('config')}
                >
                    Configuración
                </button>
                <button onClick={handleLogout}>
                    Cerrar Sesión
                </button>
            </div>
            {activeTab === 'appointments' && <AppointmentsPanel />}
            {activeTab === 'services' && <ServicesPanel currentStaff={staff} />}
            {activeTab === 'schedule' && <StaffSchedulePanel currentStaff={staff} />}
            {activeTab === 'staff' && isAdmin && <StaffManagementPanel />}
            {activeTab === 'config' && isAdmin && <StaffConfigPanel />}
        </div>
    );
}
