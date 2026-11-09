import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuSquareMenu } from 'react-icons/lu';
import AppointmentsPanel from '../components/staff/AppointmentsPanel';
import ServicesPanel from '../components/staff/ServicesPanel';
import StaffManagementPanel from '../components/staff/StaffManagementPanel';
import StaffSchedulePanel from '../components/staff/StaffSchedulePanel';
import StaffConfigPanel from '../components/staff/StaffConfigPanel'
import ServiceStats from '../components/staff/ServiceStats'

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

    const handleLogout = () => {
        localStorage.removeItem('staff-token');
        localStorage.removeItem('staff');
        navigate('/login');
    };

    const changeTab = (tab: 'stats' | 'appointments' | 'services' | 'staff' | 'schedule' | 'config') => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
    };

    useEffect(() => {
        const footer = document.getElementById('footer')
        if (!footer) return
        const intersectionObserver = new IntersectionObserver(([entry]) => {
            const sidebar = document.getElementById('sidebar')
            if (entry.isIntersecting) {
                sidebar!.classList.add('lock')
            } else {
                sidebar!.classList.remove('lock')
            }
        }, {
            root: null,
            threshold: 0
        })
        intersectionObserver.observe(footer)
        return () => {
            intersectionObserver.disconnect()
        }
    }, [])

    if (!staff) {
        return (
            <p>Cargando panel...</p>
        );
    }
    const isAdmin = staff.role === 'admin';

    return (
        <div className="container flex column gap-05 padding-b-1 dashboard-container">
            <LuSquareMenu onClick={() => setIsSidebarOpen(!isSidebarOpen)} />
            <div className={`sidebar flex column padding-1 ${isSidebarOpen && "open"}`} id="sidebar">
                <button className={`${activeTab === 'appointments' && "active"}`} onClick={() => changeTab('appointments')}>
                    Reservas
                </button>
                <button className={`${activeTab === 'services' && "active"}`} onClick={() => changeTab('services')}>
                    Servicios
                </button>
                <button className={`${activeTab === 'schedule' && "active"}`} onClick={() => changeTab('schedule')}>
                    Horario laboral
                </button>
                <button className={`${activeTab === 'staff' && "active"}`} onClick={() => changeTab('staff')} >
                    Personal
                </button>
                <button className={`${activeTab === 'stats' && "active"}`} onClick={() => changeTab('stats')} >
                    Estadísticas
                </button>
                <button className={`${activeTab === 'config' && "active"}`} onClick={() => changeTab('config')} >
                    Configuración
                </button>
                <button onClick={handleLogout}> Cerrar Sesión </button>
            </div>
            {activeTab === 'appointments' && <AppointmentsPanel />}
            {activeTab === 'services' && <ServicesPanel currentStaff={staff} />}
            {activeTab === 'schedule' && <StaffSchedulePanel currentStaff={staff} />}
            {activeTab === 'staff' && isAdmin && <StaffManagementPanel />}
            {activeTab === 'config' && isAdmin && <StaffConfigPanel />}
            {activeTab === 'stats' && <ServiceStats />}
        </div>
    );
}
