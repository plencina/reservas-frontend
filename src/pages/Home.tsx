import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SiLinkerd } from 'react-icons/si';
//import { BsPaperclip } from 'react-icons/bs';

export default function Home() {
    const navigate = useNavigate();
    const [redirecting, setRedirecting] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // Redirección automática si ya tiene turnos y no viene del footer
    useEffect(() => {
        if (window.location.search.includes('home')) {
            alert('buy - close in buy haha home toy - HT niceee bro omg looool')
        }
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

    return (
        <main ref={ref}>
            <section className="home max-size flex center relative">
                <div className="home_information">
                    <h1>HERMES</h1>
                    <p>- ESTÉTICA PROFESIONAL -</p>
                    <Link to="/selector" className="link"> GESTIONAR RESERVA </Link>
                </div>
                <img className="sculpture" src='/head.png' />

            </section>
            <section className="max-size elements">
                <div className="grid-item ">
                    <h3>CLÁSICO</h3>
                    <p>Un corte de pelo simple con tijera,  formal y presentable. Variedad de tijeras y uso mínimo de máquina. Formal. Incluye talco y gel</p>
                </div>
                <div className="grid-item">
                    <h3>BARBA</h3>
                    <p>El servicio se hace con máquina y afeitadora. Incluye espuma y cosméticos</p>
                </div>
                <div className="grid-item">
                    <h3>TINTURA</h3>
                    <p>Variedad y colores. Incluye decolorado y tintura con marcas oficiales</p>
                </div>
                <div className="grid-item">
                    <h3>SPA FULL BODY</h3>
                    <p>Sesión completa de Spá. Relajar tu cuerpo. Incluye masajes con piedras naturales, sahumerios, música ambiente, luz baja</p>
                </div>
                <div className="grid-item">
                    <h3>MÁS INFO</h3>
                </div>
                <div className="grid-item">
                    <h3>MODERNO</h3>
                    <p>Degradado lineal que asciende desde 0 milímetros hasta 3 o 4, la parte superior es a elección del cliente. Normalmente se peina hacia un lado</p>
                </div>
            </section>
        </main>
    );
}

/*
<div className="marquee">
{
apiResponse.elements.map((element, index) => <p id={`${index}`} className='marquee-item marquee-last' key={index}>{element}</p>)
}
</div>
*/