import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Alert, Snackbar } from '@mui/material';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import AlternateEmailRoundedIcon from '@mui/icons-material/AlternateEmailRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { AuthContext } from '../contexts/AuthContext';
import styles from '../styles/auth.module.css';

export default function Authentication() {
    const location = useLocation();
    const initialFormState = location.state?.formState ?? 0;
    const redirectTo = location.state?.redirectTo || "/home";

    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [name, setName] = React.useState("");
    const [error, setError] = React.useState("");
    const [message, setMessage] = React.useState("");
    const [formState, setFormState] = React.useState(initialFormState);
    const [open, setOpen] = React.useState(false);
    const [showPassword, setShowPassword] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const { handleRegister, handleLogin } = React.useContext(AuthContext);

    const switchFormMode = (mode) => {
        setFormState(mode);
        setError("");
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            if (formState === 0) {
                await handleLogin(username, password, redirectTo);
            } else {
                const result = await handleRegister(name, username, password);
                setUsername("");
                setName("");
                setPassword("");
                setMessage(result || "Account created! Please sign in.");
                setOpen(true);
                setFormState(0);
            }
        } catch (err) {
            const errMsg =
                err?.response?.data?.message ||
                "Something went wrong. Please check your details and try again.";
            setError(errMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.authPage}>
            <div className={styles.authBackdrop} />

            <div className={styles.authShell}>
                <section className={styles.authFormPanel}>
                    <div className={styles.cardTopBar}>
                        <Link to="/" className={styles.backLink}>
                            <ArrowBackRoundedIcon fontSize="small" />
                            <span>Back to Home</span>
                        </Link>
                        <div className={styles.brandRow}>
                            <span className={styles.brandBadge}>
                                <VideocamRoundedIcon fontSize="small" />
                            </span>
                            <span className={styles.brandName}>Apna Video Call</span>
                        </div>
                    </div>

                    <div className={styles.formHeader}>
                        <h1>{formState === 0 ? "Welcome back" : "Create your account"}</h1>
                        <p>
                            {formState === 0
                                ? "Sign in to start or join a video meeting"
                                : "Join Apna Video Call in just a few seconds"}
                        </p>
                    </div>

                    <div className={styles.tabSwitcher} role="tablist" aria-label="Authentication mode">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={formState === 0}
                            className={`${styles.tabBtn} ${formState === 0 ? styles.tabBtnActive : ""}`}
                            onClick={() => switchFormMode(0)}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={formState === 1}
                            className={`${styles.tabBtn} ${formState === 1 ? styles.tabBtnActive : ""}`}
                            onClick={() => switchFormMode(1)}
                        >
                            Sign Up
                        </button>
                    </div>

                    <form className={styles.authForm} onSubmit={handleAuth}>
                        {formState === 1 && (
                            <div className={styles.fieldGroup}>
                                <label htmlFor="fullname">Full Name</label>
                                <div className={styles.inputWrap}>
                                    <span className={styles.inputIcon}>
                                        <PersonOutlineRoundedIcon fontSize="small" />
                                    </span>
                                    <input
                                        id="fullname"
                                        name="name"
                                        type="text"
                                        className={styles.authInput}
                                        placeholder="Enter your full name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>
                            </div>
                        )}

                        <div className={styles.fieldGroup}>
                            <label htmlFor="username">Username</label>
                            <div className={styles.inputWrap}>
                                <span className={styles.inputIcon}>
                                    <AlternateEmailRoundedIcon fontSize="small" />
                                </span>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    className={styles.authInput}
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    autoFocus={formState === 0}
                                />
                            </div>
                        </div>

                        <div className={styles.fieldGroup}>
                            <label htmlFor="password">Password</label>
                            <div className={styles.inputWrap}>
                                <span className={styles.inputIcon}>
                                    <LockOutlinedIcon fontSize="small" />
                                </span>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    className={`${styles.authInput} ${styles.authInputWithToggle}`}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className={styles.passwordToggle}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <VisibilityOffRoundedIcon fontSize="small" />
                                    ) : (
                                        <VisibilityRoundedIcon fontSize="small" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className={styles.errorBox} role="alert">
                                <ErrorOutlineRoundedIcon fontSize="small" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={isSubmitting}
                        >
                            <span>
                                {isSubmitting
                                    ? "Please wait..."
                                    : formState === 0
                                        ? "Login"
                                        : "Create Account"}
                            </span>
                            {!isSubmitting && <ArrowForwardRoundedIcon fontSize="small" />}
                        </button>
                    </form>

                    <p className={styles.switchHint}>
                        {formState === 0 ? "Don't have an account?" : "Already have an account?"}
                        <button
                            type="button"
                            onClick={() => switchFormMode(formState === 0 ? 1 : 0)}
                        >
                            {formState === 0 ? "Sign Up" : "Sign In"}
                        </button>
                    </p>
                </section>
            </div>

            <Snackbar
                open={open}
                autoHideDuration={4000}
                onClose={() => setOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setOpen(false)}
                    severity="success"
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {message}
                </Alert>
            </Snackbar>
        </div>
    );
}
