import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SiLinkerd } from 'react-icons/si';
//import { BsPaperclip } from 'react-icons/bs';

export default function Home() {
    const navigate = useNavigate();
    const [redirecting, setRedirecting] = useState(false);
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

    /*
        const [design, setDesign] = useState(0);
    
        const scroll = (forward: boolean) => {
            if (!ref.current) return;
            setDesign((prev) => (forward ? prev + 1 : prev - 1));
            ref.current.scrollBy({
                left: forward ? window.innerWidth : -window.innerWidth,
                behavior: 'smooth',
            });
        };

    interface state {
        elements: number[]
        count: number
    }

    const [apiResponse, setApiResponse] = useState<state>({
        elements: [1, 2, 3, 4, 5, 6, 7, 8],
        count: 0
    });
    const [intervalId, setIntervalId] = useState<number>()

    const fake = () => {
        const resetAnimation = () => {
            setApiResponse((state) => {
                const element = document.getElementById(state.count.toString())
                const next = document.getElementById((state.count == state.elements.length - 1 ? 0 : state.count + 1).toString())
                element?.classList.add('swift')
                next?.classList.remove('swift')
                return { ...state, count: state.count === state.elements.length - 1 ? 0 : state.count + 1 }
            })
        }
        const id = setInterval(resetAnimation, 1000)
        setIntervalId(id)
    }
            */

    return (
        <main ref={ref}>
            <section className="home max-size flex center textured relative">
                <div className="home_information">
                    <h1>HERMES</h1>
                    <p>- ESTÉTICA PROFESIONAL -</p>
                    <Link to="/selector" className="link"> GESTIONAR RESERVA </Link>
                </div>
                <img className="sculpture" src='/head.png' />
                {
                    /*
                    <button style={{ position: 'fixed', top: '4rem', zIndex: 99 }} onClick={!intervalId ? fake : () => {
                    clearInterval(intervalId)
                }}>nice? {intervalId}</button>
                    */
                }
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