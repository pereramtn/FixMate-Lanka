
import { FaHeart } from "react-icons/fa";

import "./Footer.css";

const Footer = () => {
    return (
        <footer className="dashboard-footer">

            <p>
                © {new Date().getFullYear()} <strong>FixMate Lanka</strong>.
                All Rights Reserved.
            </p>

            <span>
                Made with <FaHeart /> in Sri Lanka
            </span>

        </footer>
    );
};

export default Footer;
