import React, { useState } from 'react'
import "../App.css"
import { Link, useNavigate } from 'react-router-dom'
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ScreenShareRoundedIcon from '@mui/icons-material/ScreenShareRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';

export default function LandingPage() {
    const router = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem("token")));

    const handleJoinAsGuest = () => {
        const guestCode = Math.random().toString(36).substring(2, 8);
        const token = localStorage.getItem("token");

        if (token) {
            router(`/${guestCode}`);
        } else {
            router("/auth", { state: { formState: 0, redirectTo: `/${guestCode}` } });
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
    };

    return (
        <div className='landingPageContainer'>
            <div className="landingOverlay" />

            <nav className="landingNav">
                <Link to="/" className='navHeader'>
                    <span className="brandIcon">
                        <VideocamRoundedIcon fontSize="small" />
                    </span>
                    <h2>Apna Video Call</h2>
                </Link>

                <div className='navlist'>
                    <button
                        type="button"
                        className="navBtn navGhostBtn"
                        onClick={handleJoinAsGuest}
                    >
                        Join as Guest
                    </button>

                    {isLoggedIn ? (
                        <>
                            <button
                                type="button"
                                className="navBtn navOutlineBtn"
                                onClick={() => router("/history")}
                            >
                                History
                            </button>
                            <button
                                type="button"
                                className="navBtn navPrimaryBtn"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="navBtn navOutlineBtn"
                                onClick={() => router("/auth", { state: { formState: 1 } })}
                            >
                                Register
                            </button>
                            <button
                                type="button"
                                className="navBtn navPrimaryBtn"
                                onClick={() => router("/auth", { state: { formState: 0 } })}
                            >
                                Login
                            </button>
                        </>
                    )}
                </div>
            </nav>

            <main className="landingMainContainer">
                <section className="heroContent">
                    <div className="heroBadge">
                        <span className="liveDot" />
                        <span>HD Video &bull; Real-Time Chat</span>
                    </div>

                    <h1>
                        <span className="heroHighlight">Connect</span> with your loved ones
                    </h1>

                    <p className="heroSubtitle">
                        Cover every distance effortlessly with crystal-clear video calls,
                        instant meeting rooms, and seamless screen sharing.
                    </p>

                    <div className="heroActions">
                        <Link to={isLoggedIn ? "/home" : "/auth"} className="ctaPrimary">
                            <span>Get Started</span>
                            <ArrowForwardRoundedIcon fontSize="small" />
                        </Link>
                        <button
                            type="button"
                            className="ctaSecondary"
                            onClick={handleJoinAsGuest}
                        >
                            <VideocamRoundedIcon fontSize="small" />
                            <span>Join as Guest</span>
                        </button>
                    </div>

                    <div className="heroFeatures">
                        <div className="featurePill">
                            <BoltRoundedIcon fontSize="small" />
                            <span>Instant Rooms</span>
                        </div>
                        <div className="featurePill">
                            <ScreenShareRoundedIcon fontSize="small" />
                            <span>Screen Share</span>
                        </div>
                        <div className="featurePill">
                            <ChatBubbleOutlineRoundedIcon fontSize="small" />
                            <span>Live In-Call Chat</span>
                        </div>
                    </div>
                </section>

                <section className="heroVisual">
                    <div className="heroImageGlow" />
                    <img src="/mobile.png" alt="Apna Video Call preview" className="heroImage" />
                </section>
            </main>
        </div>
    )
}
