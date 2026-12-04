import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RestoreIcon from '@mui/icons-material/Restore';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import KeyboardRoundedIcon from '@mui/icons-material/KeyboardRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AddVideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import withAuth from '../utils/withAuth';
import { AuthContext } from '../contexts/AuthContext';
import styles from '../styles/home.module.css';

function HomeComponent() {
    const navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const [error, setError] = useState("");
    const { addToUserHistory } = useContext(AuthContext);

    const joinRoom = async (code) => {
        const trimmedCode = code.trim();
        if (!trimmedCode) {
            setError("Please enter a meeting code.");
            return;
        }
        setError("");
        try {
            await addToUserHistory(trimmedCode);
        } catch {
            // Still allow entering the meeting room if history logging fails
        }
        navigate(`/${trimmedCode}`);
    };

    const handleJoinVideoCall = async (e) => {
        e.preventDefault();
        await joinRoom(meetingCode);
    };

    const handleInstantMeeting = async () => {
        const randomCode = Math.random().toString(36).substring(2, 8);
        await joinRoom(randomCode);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/auth");
    };

    return (
        <div className={styles.homePage}>
            <div className={styles.homeOverlay} />

            <header className={styles.navBar}>
                <Link to="/home" className={styles.brandGroup}>
                    <span className={styles.brandIcon}>
                        <VideocamRoundedIcon fontSize="small" />
                    </span>
                    <h2>Apna Video Call</h2>
                </Link>

                <div className={styles.navActions}>
                    <button
                        type="button"
                        className={styles.navActionBtn}
                        onClick={() => navigate("/history")}
                    >
                        <RestoreIcon fontSize="small" />
                        <span>History</span>
                    </button>

                    <button
                        type="button"
                        className={`${styles.navActionBtn} ${styles.logoutBtn}`}
                        onClick={handleLogout}
                    >
                        <LogoutRoundedIcon fontSize="small" />
                        <span>Logout</span>
                    </button>
                </div>
            </header>

            <main className={styles.meetContainer}>
                <section className={styles.leftPanel}>
                    <h1>
                        Quality <span className={styles.accentText}>Video Calls</span> Made Simple
                    </h1>

                    <form className={styles.joinForm} onSubmit={handleJoinVideoCall}>
                        <div className={styles.inputWrap}>
                            <span className={styles.inputIcon}>
                                <KeyboardRoundedIcon fontSize="small" />
                            </span>
                            <input
                                type="text"
                                className={styles.codeInput}
                                placeholder="Enter meeting code"
                                value={meetingCode}
                                onChange={(e) => {
                                    setMeetingCode(e.target.value);
                                    if (error) setError("");
                                }}
                            />
                        </div>
                        <button type="submit" className={styles.joinBtn}>
                            <span>Join</span>
                            <ArrowForwardRoundedIcon fontSize="small" />
                        </button>
                    </form>

                    {error && <p className={styles.errorText}>{error}</p>}

                    <div className={styles.instantRow}>
                        <button
                            type="button"
                            className={styles.instantBtn}
                            onClick={handleInstantMeeting}
                        >
                            <AddVideoCallRoundedIcon fontSize="small" />
                            <span>New Meeting</span>
                        </button>
                    </div>
                </section>

                <section className={styles.rightPanel}>
                    <div className={styles.visualGlow} />
                    <img
                        src="/mobile.png"
                        alt="Apna Video Call preview"
                        className={styles.previewImage}
                    />
                </section>
            </main>
        </div>
    );
}

const AuthenticatedHome = withAuth(HomeComponent);
export default AuthenticatedHome;
