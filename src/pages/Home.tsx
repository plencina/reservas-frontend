import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNavStore } from '../store/navStore';
import { SiLinkerd } from 'react-icons/si';
import { FaArrowRight, FaArrowLeft } from 'react-icons/fa';
import { BsPaperclip } from 'react-icons/bs';
import styles from './Home.module.css';

export default function Home() {
    const navigate = useNavigate();
    const [redirecting, setRedirecting] = useState(false);
    const { setData } = useNavStore();
    const [design, setDesign] = useState(0);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setData({
            logo: true,
            title: '',
            description: '',
        });
    }, [setData]);

    // Redirección automática si ya tiene turnos
    useEffect(() => {
        const saved = localStorage.getItem('appointments');
        if (saved) {
            try {
                const appointments = JSON.parse(saved);
                if (appointments.length > 0) {
                    setRedirecting(true);
                    navigate('/my-appointment');
                }
            } catch (e) {
                console.error(e);
            }
        }
    }, [navigate]);

    if (redirecting) {
        return (
            <div className={styles.redirect}>
                <span>
                    <SiLinkerd />
                    <p>Redirigiendo...</p>
                </span>
            </div>
        );
    }

    const scroll = (forward: boolean) => {
        if (!ref.current) return;
        setDesign((prev) => (forward ? prev + 1 : prev - 1));
        ref.current.scrollBy({
            left: forward ? window.innerWidth : -window.innerWidth,
            behavior: 'smooth',
        });
    };

    return (
        <main ref={ref} className={styles.main}>
            {design > 0 && (
                <span
                    className={`${styles.arrow} ${styles.arrowLeft}`}
                    onClick={() => scroll(false)}
                >
                    <FaArrowLeft />
                </span>
            )}

            {design < 1 && (
                <span
                    className={`${styles.arrow} ${styles.arrowRight}`}
                    onClick={() => scroll(true)}
                >
                    <FaArrowRight />
                </span>
            )}

            <section className={styles.section}>
                <div className={styles.left}>
                    <h1>THE SALON</h1>
                    <span>
                        <BsPaperclip className={styles.icon} />
                        <p>Estética profesional</p>
                    </span>
                    <span>
                        <BsPaperclip className={styles.icon} />
                        <p>Variedad y calidad</p>
                    </span>
                    <span>
                        <BsPaperclip className={styles.icon} />
                        <p>Experiencia premium</p>
                    </span>

                    <Link to="/selector" className={styles.link}>
                        Reservar turno <b>ahora</b>
                    </Link>
                </div>

                <div className={styles.right}>
                    <img src="/sculpture.png" alt="The Salon" loading="lazy" />
                </div>
            </section>
        </main>
    );
}