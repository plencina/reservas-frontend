import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SiLinkerd } from 'react-icons/si';
import { BsPaperclip } from 'react-icons/bs';

export default function Home() {
    const navigate = useNavigate();
    const [redirecting, setRedirecting] = useState(false);
    const [design, setDesign] = useState(0);
    const ref = useRef<HTMLDivElement>(null);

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
            <div className="redirect">
                <div>
                    <SiLinkerd />
                    <p>Redirigiendo...</p>
                </div>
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
        <main ref={ref} className="main">
            <section className="section home">
                <div className="home_information">
                    <h1>HERMES</h1>
                    <p>- ESTÉTICA PROFESIONAL -</p>
                    <Link to="/selector" className="link">
                        GESTIONAR RESERVA
                    </Link>
                </div>
                <img className="sculpture" src='/head.png' />
                <img className="pilar a" src='/columna.png' />
                <img className="pilar b" src='/columna.png' />
            </section>
        </main>
    );
}

/*
                <p>Variedad y calidad</p>
                <p>Experiencia premium</p>
                <Link to="/selector" className="link">
                    Reservar turno <b>ahora</b>
                </Link>
*/