export default function Footer() {
    return <footer className="footer w-100 flex center" id="footer">
        <div className="flex column">
            <h3 className="padding-b-1"><a href="/?footer=true">Hermes</a></h3>
            <p>Salón de estetica</p>
            <p>+ funcional</p>
        </div>
        <div className="flex column">
            <a href="/?home=true">Inicio</a>
            <a href="">Hacer una reserva</a>
            <a href="">Servicios disponibles</a>
            <a href="">Horarios disponibles</a>
            <a href="">Personal capacitado</a>
            <a href="">Busco una entrevista</a>
        </div>
        <div className="flex column">
            <a href="">Horario semanal</a>
            <a href="">Hacer una queja</a>
            <a href="">Llegar al lugar con maps</a>
            <a href="/login">Iniciar sesión</a>
            <a href="/guale">Gualeguaychú - Entre Ríos</a>
            <a>1ro de mayo 223</a>
        </div>
        <p className="signature">© Plenus - github plencina. Todos los derechos reservados</p>
    </footer>
}
