import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded';
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded';
import { AuthContext } from '../contexts/AuthContext';
import styles from '../styles/history.module.css';

export default function History() {
    const { getHistoryOfUser } = useContext(AuthContext);
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);

    const routeTo = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const history = await getHistoryOfUser();
                setMeetings(Array.isArray(history) ? [...history].reverse() : []);
            } catch {
                setMeetings([]);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    return (
        <div className={styles.historyPage}>
            <div className={styles.historyOverlay} />

            <header className={styles.navBar}>
                <Link to="/home" className={styles.brandGroup}>
                    <span className={styles.brandIcon}>
                        <VideocamRoundedIcon fontSize="small" />
                    </span>
                    <h2>Apna Video Call</h2>
                </Link>

                <button
                    type="button"
                    className={styles.homeBtn}
                    onClick={() => routeTo("/home")}
                >
                    <HomeRoundedIcon fontSize="small" />
                    <span>Home</span>
                </button>
            </header>

            <main className={styles.mainContainer}>
                <div className={styles.pageHeader}>
                    <div className={styles.titleGroup}>
                        <h1>Meeting History</h1>
                        {!loading && (
                            <span className={styles.countPill}>
                                {meetings.length} {meetings.length === 1 ? "meeting" : "meetings"}
                            </span>
                        )}
                    </div>
                </div>

                {loading ? (
                    <div className={styles.emptyState}>
                        <p style={{ marginBottom: 0 }}>Loading history...</p>
                    </div>
                ) : meetings.length > 0 ? (
                    <div className={styles.cardsGrid}>
                        {meetings.map((e, i) => (
                            <article className={styles.meetingCard} key={e._id || i}>
                                <div className={styles.codeGroup}>
                                    <span className={styles.meetingIcon}>
                                        <VideocamRoundedIcon fontSize="small" />
                                    </span>
                                    <div style={{ minWidth: 0 }}>
                                        <p className={styles.codeLabel}>Meeting Code</p>
                                        <p className={styles.codeValue}>{e.meetingCode}</p>
                                    </div>
                                </div>

                                <div className={styles.cardFooter}>
                                    <span className={styles.dateTag}>
                                        <CalendarTodayRoundedIcon sx={{ fontSize: 15 }} />
                                        <span>Date: {formatDate(e.date)}</span>
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>
                            <RestoreRoundedIcon />
                        </div>
                        <h3>No meetings yet</h3>
                        <p>Your joined or created meeting codes will appear here.</p>
                    </div>
                )}
            </main>
        </div>
    );
}
