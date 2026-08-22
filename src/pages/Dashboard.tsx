import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNavStore } from '../store/navStore';
import { LuSquareMenu } from 'react-icons/lu';
import AppointmentsPanel from '../components/staff/AppointmentsPanel';
import ServicesPanel from '../components/staff/ServicesPanel';
import StaffManagementPanel from '../components/staff/StaffManagementPanel';
import StaffSchedulePanel from '../components/staff/StaffSchedulePanel';
import styles from './Dashboard.module.css'; // o el path que uses


export default function Dashboard() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [staff, setStaff] = useState<any>(null);
    const { setData, activeTab, setActiveTab } = useNavStore();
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
        if (staff) {
            setData({
                logo: true,
                title: 'Panel de Staff',
                description: `Bienvenido, ${staff.name} (${staff.role})`,
            });
        }
    }, [staff, setData]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeTab]);

    if (!staff) {
        return (
            <div className={styles.container}>
                <p>Cargando panel...</p>
            </div>
        );
    }

    const handleLogout = () => {
        localStorage.removeItem('staff-token');
        localStorage.removeItem('staff');
        navigate('/login');
    };

    const changeTab = (tab: 'appointments' | 'services' | 'staff' | 'schedule') => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
    };
    const isAdmin = staff.role === 'admin';

    return (
        <div className={styles.container}>

            <button
                className={styles.sidebarButton}
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
                <LuSquareMenu className={styles.icon} />
            </button>
            <div className={`${styles.sidebar} ${isSidebarOpen ? styles.isOpen : ''}`}>
                <button
                    className={activeTab === 'appointments' ? styles.active : ''}
                    onClick={() => changeTab('appointments')}
                >
                    Turnos
                </button>
                <button
                    className={activeTab === 'services' ? styles.active : ''}
                    onClick={() => changeTab('services')}
                >
                    Servicios
                </button>
                <button
                    className={activeTab === 'schedule' ? styles.active : ''}
                    onClick={() => changeTab('schedule')}
                >
                    Horario laboral
                </button>
                <button
                    className={activeTab === 'staff' ? styles.active : ''}
                    onClick={() => changeTab('staff')}
                >
                    Personal
                </button>

                <button onClick={handleLogout} className={styles.logoutBtn}>
                    Cerrar Sesión
                </button>
            </div>
            <div className={styles.content}>
                {activeTab === 'appointments' && <AppointmentsPanel />}
                {activeTab === 'services' && <ServicesPanel currentStaff={staff} />}
                {activeTab === 'schedule' && <StaffSchedulePanel currentStaff={staff} />}
                {activeTab === 'staff' && isAdmin && <StaffManagementPanel />}
            </div>
        </div>
    );
}