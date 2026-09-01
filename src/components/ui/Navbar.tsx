import { Link, useLocation } from 'react-router-dom';
import { getHeaderInformation } from "../../lib/utils";

export default function Navbar() {
    const location = useLocation();

    if (location.pathname === '/') return null;
    const information = getHeaderInformation(location.pathname)
    return (
        <nav className="navbar flex center w-100 blur">
            <Link to="/">R</Link>
            <div className="flex center column gap-0">
                <h3>{information.title}</h3>
                <p>{information.description}</p>
            </div>
        </nav>
    );
}