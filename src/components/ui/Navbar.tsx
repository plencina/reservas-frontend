import { Link, useLocation } from 'react-router-dom';
import { getHeaderInformation } from "../../lib/utils";

export default function Navbar() {
    const location = useLocation();
    //<Link to="/">R</Link>

    if (location.pathname === '/') return null;
    const information = getHeaderInformation(location.pathname)
    return (
        <nav className="navbar w-100 blur flex align-center">
            <div className="flex column gap-0">
                <h3>{information.title}</h3>
                <p>{information.description}</p>
            </div>
        </nav>
    );
}