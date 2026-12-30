
import { Link } from "react-router-dom";

import {
    FaArrowRight,
    FaTools,
    FaBolt,
    FaFaucet,
    FaSnowflake,
    FaBroom,
    FaShieldAlt,
    FaStar,
    FaCheckCircle,
    FaUserTie,
    FaClock,
    FaSearch,
    FaCalendarCheck,
    FaWrench,
    FaHome,
    FaPhoneAlt,
    FaHammer,
    FaQuoteLeft
} from "react-icons/fa";

import logo from "../../assets/images/fixmate-logo.png";

import "./Home.css";

const Home = () => {

    const services = [
        {
            icon: <FaBolt />,
            name: "Electrical Services",
            description: "Professional electrical repairs and installations."
        },
        {
            icon: <FaFaucet />,
            name: "Plumbing Services",
            description: "Reliable plumbing repairs and maintenance."
        },
        {
            icon: <FaSnowflake />,
            name: "AC Repair",
            description: "Keep your home cool with expert AC technicians."
        },
        {
            icon: <FaBroom />,
            name: "Cleaning Services",
            description: "Enjoy a clean and comfortable living space."
        }
    ];

    const features = [
        {
            icon: <FaShieldAlt />,
            title: "Verified Professionals",
            description: "Connect with service providers verified by our team."
        },
        {
            icon: <FaStar />,
            title: "Trusted Service",
            description: "Choose professionals based on customer reviews."
        },
        {
            icon: <FaClock />,
            title: "Save Your Time",
            description: "Find and request home services conveniently."
        }
    ];

    const steps = [
        {
            icon: <FaSearch />,
            number: "01",
            title: "Find a Professional",
            description: "Search for the service you need in your area."
        },
        {
            icon: <FaCalendarCheck />,
            number: "02",
            title: "Request a Service",
            description: "Choose a professional and submit your booking."
        },
        {
            icon: <FaCheckCircle />,
            number: "03",
            title: "Get the Job Done",
            description: "Connect with your professional and enjoy the service."
        }
    ];

    return (
        <div className="home-page">

            {/* NAVIGATION */}

            <header className="home-navbar">

                <div className="home-nav-container">

                    <Link to="/" className="home-logo">
                        <img src={logo} alt="FixMate Lanka Logo" />
                    </Link>

                    <nav className="home-nav-links">
                        <a href="#home" className="active">Home</a>
                        <a href="#services">Services</a>
                        <a href="#why-us">Why FixMate</a>
                        <a href="#how-it-works">How It Works</a>
                    </nav>

                    <div className="home-nav-actions">

                        <Link to="/login" className="home-nav-login">
                            Login
                        </Link>

                        <Link to="/register" className="home-nav-register">
                            Register
                            <FaArrowRight />
                        </Link>

                    </div>

                </div>

            </header>


            {/* HERO SECTION */}

            <section className="home-hero" id="home">

                <div className="hero-decoration hero-decoration-one"></div>
                <div className="hero-decoration hero-decoration-two"></div>

                <div className="home-hero-container">

                    {/* HERO CONTENT */}

                    <div className="home-hero-content">

                        <span className="hero-tagline">
                            <FaHome />
                            YOUR TRUSTED HOME SERVICE PARTNER
                        </span>

                        <h1>
                            Your Home.
                            <br />
                            Our <span>Expertise.</span>
                        </h1>

                        <p className="hero-description">
                            From small repairs to major home improvements,
                            FixMate Lanka connects you with skilled and
                            trusted professionals who care about your home.
                        </p>

                        <div className="hero-trust-message">
                            <FaShieldAlt />
                            Trusted Professionals. Reliable Services.
                        </div>

                        {/* ANIMATED QUOTES */}

                        <div className="hero-quotes">

                            <div className="hero-quote-item">
                                <FaQuoteLeft />
                                <p>
                                    Your home deserves the best care.
                                </p>
                            </div>

                            <div className="hero-quote-item">
                                <FaQuoteLeft />
                                <p>
                                    Skilled hands. Reliable solutions.
                                </p>
                            </div>

                            <div className="hero-quote-item">
                                <FaQuoteLeft />
                                <p>
                                    Every home problem has a FixMate.
                                </p>
                            </div>

                        </div>

                        <div className="hero-mini-highlights">

                            <span>
                                <FaCheckCircle />
                                Verified Experts
                            </span>

                            <span>
                                <FaCheckCircle />
                                Quality Work
                            </span>

                            <span>
                                <FaCheckCircle />
                                Easy Booking
                            </span>

                        </div>

                    </div>


                    {/* ANIMATED WORKERS SCENE */}

                    <div className="home-hero-visual">

                        <div className="scene-glow"></div>

                        <div className="scene-heading">
                            <span>OUR PROFESSIONALS AT WORK</span>
                            <FaTools />
                        </div>

                        <div className="worker-scene">

                            {/* PLUMBER */}

                            <div className="worker-card worker-plumber">

                                <div className="worker-card-top">
                                    <span className="worker-status"></span>
                                    PLUMBING
                                </div>

                                <div className="worker-animation plumber-animation">

                                    <div className="worker-emoji">
                                        👨‍🔧
                                    </div>

                                    <div className="worker-tool">
                                        <FaFaucet />
                                    </div>

                                    <div className="water-drop drop-one"></div>
                                    <div className="water-drop drop-two"></div>
                                    <div className="water-drop drop-three"></div>

                                </div>

                                <div className="worker-card-info">
                                    <strong>Expert Plumber</strong>
                                    <span>Fixing taps & pipes</span>
                                </div>

                            </div>


                            {/* CARPENTER */}

                            <div className="worker-card worker-carpenter">

                                <div className="worker-card-top">
                                    <span className="worker-status"></span>
                                    CARPENTRY
                                </div>

                                <div className="worker-animation carpenter-animation">

                                    <div className="worker-emoji">
                                        👨‍🔨
                                    </div>

                                    <div className="worker-tool hammer-animation">
                                        <FaHammer />
                                    </div>

                                    <div className="chair-illustration">
                                        <span className="chair-back"></span>
                                        <span className="chair-seat"></span>
                                        <span className="chair-leg chair-leg-one"></span>
                                        <span className="chair-leg chair-leg-two"></span>
                                    </div>

                                    <div className="wood-spark spark-one">✦</div>
                                    <div className="wood-spark spark-two">✦</div>

                                </div>

                                <div className="worker-card-info">
                                    <strong>Skilled Carpenter</strong>
                                    <span>Making furniture</span>
                                </div>

                            </div>


                            {/* ELECTRICIAN */}

                            <div className="worker-card worker-electrician">

                                <div className="worker-card-top">
                                    <span className="worker-status"></span>
                                    ELECTRICAL
                                </div>

                                <div className="worker-animation electrician-animation">

                                    <div className="worker-emoji">
                                        👨‍🔧
                                    </div>

                                    <div className="electric-board">
                                        <FaBolt />
                                    </div>

                                    <div className="electric-spark spark-one">✦</div>
                                    <div className="electric-spark spark-two">✦</div>

                                </div>

                                <div className="worker-card-info">
                                    <strong>Expert Electrician</strong>
                                    <span>Safe electrical work</span>
                                </div>

                            </div>


                            {/* BUILDER */}

                            <div className="worker-card worker-builder">

                                <div className="worker-card-top">
                                    <span className="worker-status"></span>
                                    CONSTRUCTION
                                </div>

                                <div className="worker-animation builder-animation">

                                    <div className="worker-emoji">
                                        👷
                                    </div>

                                    <div className="building-illustration">
                                        <div className="building-roof"></div>
                                        <div className="building-body">
                                            <span></span>
                                            <span></span>
                                            <span></span>
                                            <div className="building-door"></div>
                                        </div>
                                    </div>

                                    <div className="building-tool">
                                        <FaTools />
                                    </div>

                                </div>

                                <div className="worker-card-info">
                                    <strong>Professional Builder</strong>
                                    <span>Building better homes</span>
                                </div>

                            </div>

                        </div>

                        <div className="scene-bottom-label">
                            <span className="scene-live-dot"></span>
                            Real Professionals. Real Solutions.
                        </div>

                    </div>

                </div>

            </section>


            {/* POPULAR SERVICES */}

            <section className="home-services-section" id="services">

                <div className="home-section-heading">

                    <span>WHAT WE OFFER</span>

                    <h2>
                        Explore Our <span>Popular Services</span>
                    </h2>

                    <p>
                        Find skilled professionals for your everyday
                        home maintenance and repair needs.
                    </p>

                </div>

                <div className="home-services-grid">

                    {services.map((service, index) => (
                        <div className="home-service-card" key={index}>

                            <div className="home-service-icon">
                                {service.icon}
                            </div>

                            <h3>{service.name}</h3>

                            <p>{service.description}</p>

                            <Link to="/register">
                                Find a Professional
                                <FaArrowRight />
                            </Link>

                        </div>
                    ))}

                </div>

            </section>


            {/* WHY CHOOSE FIXMATE */}

            <section className="home-why-section" id="why-us">

                <div className="home-why-container">

                    <div className="home-why-content">

                        <span className="home-section-label">
                            WHY CHOOSE FIXMATE LANKA?
                        </span>

                        <h2>
                            Making Home Services
                            <span> Simple & Reliable.</span>
                        </h2>

                        <p>
                            We help customers connect with skilled
                            local professionals through a convenient
                            and trusted service platform.
                        </p>

                        <Link to="/register" className="home-why-btn">
                            Join FixMate Lanka
                            <FaArrowRight />
                        </Link>

                    </div>

                    <div className="home-features-grid">

                        {features.map((feature, index) => (
                            <div className="home-feature-card" key={index}>

                                <div className="home-feature-icon">
                                    {feature.icon}
                                </div>

                                <h3>{feature.title}</h3>

                                <p>{feature.description}</p>

                            </div>
                        ))}

                    </div>

                </div>

            </section>


            {/* HOW IT WORKS */}

            <section className="home-how-section" id="how-it-works">

                <div className="home-section-heading">

                    <span>SIMPLE PROCESS</span>

                    <h2>
                        How <span>FixMate Works</span>
                    </h2>

                    <p>
                        Getting the right home service is just
                        three simple steps away.
                    </p>

                </div>

                <div className="home-steps-container">

                    {steps.map((step, index) => (
                        <div className="home-step-card" key={index}>

                            <span className="home-step-number">
                                {step.number}
                            </span>

                            <div className="home-step-icon">
                                {step.icon}
                            </div>

                            <h3>{step.title}</h3>

                            <p>{step.description}</p>

                        </div>
                    ))}

                </div>

            </section>


            {/* CTA */}

            <section className="home-cta-section">

                <div className="home-cta-content">

                    <div className="home-cta-icon">
                        <FaWrench />
                    </div>

                    <h2>
                        Your Home,
                        <span> Our Priority.</span>
                    </h2>

                    <p>
                        From everyday repairs to important improvements,
                        FixMate Lanka brings the right professionals
                        closer to your home.
                    </p>

                    <div className="home-cta-quote">
                        <FaQuoteLeft />
                        <span>
                            Your Trusted Local Experts, Just a Click Away!
                        </span>
                    </div>

                </div>

            </section>


            {/* FOOTER */}

            <footer className="home-footer">

                <div className="home-footer-container">

                    <div className="home-footer-brand">

                        <img src={logo} alt="FixMate Lanka" />

                        <p>
                            Your Trusted Local Experts,
                            Just a Click Away!
                        </p>

                    </div>

                    <div className="home-footer-links">

                        <h4>Quick Links</h4>

                        <a href="#home">Home</a>
                        <a href="#services">Services</a>
                        <a href="#why-us">Why FixMate</a>
                        <a href="#how-it-works">How It Works</a>

                    </div>

                    <div className="home-footer-account">

                        <h4>Get Started</h4>

                        <Link to="/login">Login</Link>
                        <Link to="/register">Create Account</Link>

                    </div>

                    <div className="home-footer-contact">

                        <h4>Our Platform</h4>

                        <p>
                            <FaUserTie />
                            Trusted Service Providers
                        </p>

                        <p>
                            <FaPhoneAlt />
                            Convenient Home Services
                        </p>

                    </div>

                </div>

                <div className="home-footer-bottom">
                    © {new Date().getFullYear()} FixMate Lanka.
                    All rights reserved.
                </div>

            </footer>

        </div>
    );
};

export default Home;
