import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import io from "socket.io-client";
import { Badge } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import CallEndIcon from '@mui/icons-material/CallEnd';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import ChatIcon from '@mui/icons-material/Chat';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import styles from "../styles/videoComponent.module.css";

const server_url = import.meta.env.VITE_API_URL || "http://localhost:8000";

var connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
};

const RemoteVideo = React.memo(function RemoteVideo({ stream, socketId }) {
    const videoElRef = useRef(null);

    useEffect(() => {
        if (videoElRef.current && stream && videoElRef.current.srcObject !== stream) {
            videoElRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <video
            data-socket={socketId}
            ref={videoElRef}
            autoPlay
            playsInline
        />
    );
});

export default function VideoMeetComponent() {
    var socketRef = useRef();
    let socketIdRef = useRef();
    let localVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);
    let [audioAvailable, setAudioAvailable] = useState(true);
    let [video, setVideo] = useState();
    let [audio, setAudio] = useState();
    let [screen, setScreen] = useState();
    let [showModal, setModal] = useState(false);
    let [screenAvailable, setScreenAvailable] = useState();
    let [messages, setMessages] = useState([]);
    let [message, setMessage] = useState("");
    let [newMessages, setNewMessages] = useState(0);
    let [askForUsername, setAskForUsername] = useState(true);
    let [username, setUsername] = useState("");
    let [lobbyError, setLobbyError] = useState("");
    let [copied, setCopied] = useState(false);

    const videoRef = useRef([]);
    let [videos, setVideos] = useState([]);

    const navigate = useNavigate();
    const isLoggedIn = Boolean(localStorage.getItem("token"));
    const roomCode = window.location.pathname.replace(/^\/+/, "") || "instant-room";

    const getPermissions = async () => {
        let hasVideo = false;
        let hasAudio = false;

        try {
            const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
            hasVideo = true;
            videoStream.getTracks().forEach(t => t.stop());
        } catch {
            hasVideo = false;
        }

        try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            hasAudio = true;
            audioStream.getTracks().forEach(t => t.stop());
        } catch {
            hasAudio = false;
        }

        setVideoAvailable(hasVideo);
        setAudioAvailable(hasAudio);

        if (navigator.mediaDevices?.getDisplayMedia) {
            setScreenAvailable(true);
        } else {
            setScreenAvailable(false);
        }

        if (hasVideo || hasAudio) {
            try {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({
                    video: hasVideo,
                    audio: hasAudio
                });
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    if (localVideoref.current) {
                        localVideoref.current.srcObject = userMediaStream;
                    }
                }
            } catch (error) {
                console.log(error);
            }
        }
    };

    useEffect(() => {
        getPermissions();
    }, []);

    let silence = () => {
        let ctx = new AudioContext();
        let oscillator = ctx.createOscillator();
        let dst = oscillator.connect(ctx.createMediaStreamDestination());
        oscillator.start();
        ctx.resume();
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false });
    };

    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height });
        canvas.getContext('2d').fillRect(0, 0, width, height);
        let stream = canvas.captureStream();
        return Object.assign(stream.getVideoTracks()[0], { enabled: false });
    };

    let getUserMediaSuccess = (stream) => {
        try {
            window.localStream.getTracks().forEach(track => track.stop());
        } catch (e) { console.log(e); }

        window.localStream = stream;
        if (localVideoref.current) {
            localVideoref.current.srcObject = stream;
        }

        for (let id in connections) {
            if (id === socketIdRef.current) continue;

            connections[id].addStream(window.localStream);

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }));
                    })
                    .catch(e => console.log(e));
            });
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setVideo(false);
            setAudio(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks();
                tracks.forEach(t => t.stop());
            } catch (e) { console.log(e); }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            if (localVideoref.current) {
                localVideoref.current.srcObject = window.localStream;
            }

            for (let id in connections) {
                connections[id].addStream(window.localStream);

                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                        .then(() => {
                            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }));
                        })
                        .catch(e => console.log(e));
                });
            }
        });
    };

    let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .catch((e) => console.log(e));
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            } catch { }
        }
    };

    useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMedia();
        }
    }, [video, audio]);

    let getDislayMediaSuccess = (stream) => {
        try {
            window.localStream.getTracks().forEach(track => track.stop());
        } catch (e) { console.log(e); }

        window.localStream = stream;
        if (localVideoref.current) {
            localVideoref.current.srcObject = stream;
        }

        for (let id in connections) {
            if (id === socketIdRef.current) continue;

            connections[id].addStream(window.localStream);

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }));
                    })
                    .catch(e => console.log(e));
            });
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setScreen(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks();
                tracks.forEach(t => t.stop());
            } catch (e) { console.log(e); }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            if (localVideoref.current) {
                localVideoref.current.srcObject = window.localStream;
            }

            getUserMedia();
        });
    };

    let getDislayMedia = () => {
        if (screen) {
            if (navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then(getDislayMediaSuccess)
                    .catch((e) => console.log(e));
            }
        }
    };

    useEffect(() => {
        if (screen !== undefined) {
            getDislayMedia();
        }
    }, [screen]);

    const addMessage = (data, sender, socketIdSender) => {
        setMessages((prevMessages) => [
            ...prevMessages,
            { sender: sender, data: data }
        ]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prevNewMessages) => prevNewMessages + 1);
        }
    };

    let gotMessageFromServer = (fromId, msg) => {
        var signal = JSON.parse(msg);

        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }));
                            }).catch(e => console.log(e));
                        }).catch(e => console.log(e));
                    }
                }).catch(e => console.log(e));
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e));
            }
        }
    };

    let connectToSocketServer = () => {
        socketRef.current = io.connect(server_url, { secure: false });

        socketRef.current.on('signal', gotMessageFromServer);

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', window.location.href);
            socketIdRef.current = socketRef.current.id;

            socketRef.current.on('chat-message', addMessage);

            socketRef.current.on('user-left', (id) => {
                setVideos((prevVideos) => {
                    const updated = prevVideos.filter((v) => v.socketId !== id);
                    videoRef.current = updated;
                    return updated;
                });
            });

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {
                    if (socketListId === socketIdRef.current) return;

                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections);
                    connections[socketListId].onicecandidate = function (event) {
                        if (event.candidate != null) {
                            socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }));
                        }
                    };

                    const attachRemoteStream = (remoteStream) => {
                        setVideos(prevVideos => {
                            const exists = prevVideos.some(v => v.socketId === socketListId);
                            const updatedVideos = exists
                                ? prevVideos.map(v =>
                                    v.socketId === socketListId ? { ...v, stream: remoteStream } : v
                                )
                                : [
                                    ...prevVideos,
                                    {
                                        socketId: socketListId,
                                        stream: remoteStream,
                                        autoplay: true,
                                        playsinline: true
                                    }
                                ];
                            videoRef.current = updatedVideos;
                            return updatedVideos;
                        });
                    };

                    connections[socketListId].onaddstream = (event) => {
                        attachRemoteStream(event.stream);
                    };

                    connections[socketListId].ontrack = (event) => {
                        if (event.streams && event.streams[0]) {
                            attachRemoteStream(event.streams[0]);
                        }
                    };

                    if (window.localStream !== undefined && window.localStream !== null) {
                        connections[socketListId].addStream(window.localStream);
                    } else {
                        let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
                        window.localStream = blackSilence();
                        connections[socketListId].addStream(window.localStream);
                    }
                });

                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue;

                        try {
                            connections[id2].addStream(window.localStream);
                        } catch { }

                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }));
                                })
                                .catch(e => console.log(e));
                        });
                    }
                }
            });
        });
    };

    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();
    };

    let handleVideo = () => {
        setVideo(!video);
    };

    let handleAudio = () => {
        setAudio(!audio);
    };

    let handleScreen = () => {
        setScreen(!screen);
    };

    const stopLocalTracks = () => {
        try {
            if (localVideoref.current?.srcObject) {
                localVideoref.current.srcObject.getTracks().forEach(track => track.stop());
            }
            if (window.localStream) {
                window.localStream.getTracks().forEach(track => track.stop());
            }
        } catch { }
    };

    const cleanupCallSession = () => {
        stopLocalTracks();
        try {
            Object.values(connections).forEach(pc => pc?.close?.());
            connections = {};
            socketRef.current?.disconnect?.();
        } catch { }
    };

    let handleEndCall = () => {
        cleanupCallSession();
        navigate(isLoggedIn ? "/home" : "/");
    };

    const handleLobbyBack = () => {
        stopLocalTracks();

        if (isLoggedIn) {
            navigate("/home");
        } else if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate("/");
        }
    };

    let sendMessage = (e) => {
        if (e) e.preventDefault();
        if (!message.trim()) return;
        socketRef.current.emit('chat-message', message, username || "Guest");
        setMessage("");
    };

    let connect = (e) => {
        if (e) e.preventDefault();
        if (!username.trim()) {
            setLobbyError("Please enter your name before joining.");
            return;
        }
        setLobbyError("");
        setAskForUsername(false);
        getMedia();
    };

    const copyMeetingLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { }
    };

    const toggleChat = () => {
        setModal((prev) => {
            if (!prev) setNewMessages(0);
            return !prev;
        });
    };

    if (askForUsername) {
        return (
            <div className={styles.lobbyPage}>
                <div className={styles.lobbyOverlay} />

                <header className={styles.lobbyNav}>
                    <Link to="/" onClick={stopLocalTracks} className={styles.brandGroup}>
                        <span className={styles.brandIcon}>
                            <VideocamRoundedIcon fontSize="small" />
                        </span>
                        <h2>Apna Video Call</h2>
                    </Link>

                    <button
                        type="button"
                        onClick={handleLobbyBack}
                        className={styles.backHomeBtn}
                        style={{ cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                        <ArrowBackRoundedIcon fontSize="small" />
                        <span>Back</span>
                    </button>
                </header>

                <main className={styles.lobbyMain}>
                    <div className={styles.lobbyCard}>
                        <div className={styles.previewBox}>
                            <video
                                ref={localVideoref}
                                autoPlay
                                muted
                                playsInline
                                className={styles.previewVideo}
                            />
                            <div className={styles.previewBadge}>
                                <span className={styles.previewDot} />
                                <span>Camera Preview</span>
                            </div>
                        </div>

                        <div className={styles.lobbyFormSide}>
                            <div className={styles.roomChipRow}>
                                <span className={styles.roomChipText}>
                                    Room: <strong>{roomCode}</strong>
                                </span>
                                <button
                                    type="button"
                                    className={styles.copyBtn}
                                    onClick={copyMeetingLink}
                                >
                                    {copied ? (
                                        <>
                                            <CheckRoundedIcon sx={{ fontSize: 15 }} />
                                            <span>Copied</span>
                                        </>
                                    ) : (
                                        <>
                                            <ContentCopyRoundedIcon sx={{ fontSize: 15 }} />
                                            <span>Copy Link</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            <div className={styles.lobbyHeading}>
                                <h1>Ready to join?</h1>
                                <p>Enter your display name to enter the meeting room.</p>
                            </div>

                            <form className={styles.lobbyForm} onSubmit={connect}>
                                <div className={styles.inputWrap}>
                                    <span className={styles.inputIcon}>
                                        <PersonOutlineRoundedIcon fontSize="small" />
                                    </span>
                                    <input
                                        type="text"
                                        className={styles.nameInput}
                                        placeholder="Your name (e.g. Minhaj)"
                                        value={username}
                                        onChange={(e) => {
                                            setUsername(e.target.value);
                                            if (lobbyError) setLobbyError("");
                                        }}
                                        autoFocus
                                    />
                                </div>

                                {lobbyError && <p className={styles.errorMsg}>{lobbyError}</p>}

                                <button type="submit" className={styles.connectBtn}>
                                    <span>Connect</span>
                                    <ArrowForwardRoundedIcon fontSize="small" />
                                </button>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className={styles.meetVideoContainer}>
            <header className={styles.meetTopBar}>
                <Link to="/" onClick={cleanupCallSession} className={styles.brandGroup}>
                    <span className={styles.brandIcon}>
                        <VideocamRoundedIcon fontSize="small" />
                    </span>
                    <h2>Apna Video Call</h2>
                </Link>

                <div className={styles.roomChipRow} style={{ padding: '0.4rem 0.75rem' }}>
                    <span className={styles.roomChipText}>
                        Room: <strong>{roomCode}</strong>
                    </span>
                    <button
                        type="button"
                        className={styles.copyBtn}
                        onClick={copyMeetingLink}
                    >
                        {copied ? (
                            <>
                                <CheckRoundedIcon sx={{ fontSize: 15 }} />
                                <span>Copied</span>
                            </>
                        ) : (
                            <>
                                <ContentCopyRoundedIcon sx={{ fontSize: 15 }} />
                                <span>Copy Link</span>
                            </>
                        )}
                    </button>
                </div>
            </header>

            <main className={styles.meetStage}>
                {videos.length > 0 ? (
                    <div className={styles.conferenceView}>
                        {videos.map((v) => (
                            <div key={v.socketId} className={styles.remoteTile}>
                                <RemoteVideo stream={v.stream} socketId={v.socketId} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={styles.waitingState}>
                        <h3>Waiting for others to join...</h3>
                        <p>Share the room link or code &ldquo;{roomCode}&rdquo; to invite participants.</p>
                        <button type="button" className={styles.copyBtn} onClick={copyMeetingLink}>
                            {copied ? <CheckRoundedIcon sx={{ fontSize: 15 }} /> : <ContentCopyRoundedIcon sx={{ fontSize: 15 }} />}
                            <span>{copied ? "Link Copied" : "Copy Invite Link"}</span>
                        </button>
                    </div>
                )}

                <div className={styles.selfPreviewWrap}>
                    <video
                        className={styles.meetUserVideo}
                        ref={localVideoref}
                        autoPlay
                        muted
                        playsInline
                    />
                    <span className={styles.selfTag}>{username || "You"}</span>
                </div>
            </main>

            {showModal && (
                <aside className={styles.chatRoom}>
                    <div className={styles.chatContainer}>
                        <div className={styles.chatHeader}>
                            <h3>Meeting Chat</h3>
                            <button type="button" className={styles.chatCloseBtn} onClick={toggleChat}>
                                <CloseRoundedIcon fontSize="small" />
                            </button>
                        </div>

                        <div className={styles.chattingDisplay}>
                            {messages.length !== 0 ? (
                                messages.map((item, index) => (
                                    <div className={styles.chatBubble} key={index}>
                                        <p className={styles.chatSender}>{item.sender}</p>
                                        <p className={styles.chatText}>{item.data}</p>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyChat}>No messages yet</p>
                            )}
                        </div>

                        <form className={styles.chattingArea} onSubmit={sendMessage}>
                            <input
                                type="text"
                                className={styles.chatInput}
                                placeholder="Type a message..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                            <button type="submit" className={styles.chatSendBtn}>
                                Send
                            </button>
                        </form>
                    </div>
                </aside>
            )}

            <div className={styles.buttonContainers}>
                <button
                    type="button"
                    className={`${styles.controlBtn} ${!video ? styles.controlBtnOff : ""}`}
                    onClick={handleVideo}
                    aria-label="Toggle video"
                >
                    {video ? <VideocamIcon /> : <VideocamOffIcon />}
                </button>

                <button
                    type="button"
                    className={`${styles.controlBtn} ${!audio ? styles.controlBtnOff : ""}`}
                    onClick={handleAudio}
                    aria-label="Toggle microphone"
                >
                    {audio ? <MicIcon /> : <MicOffIcon />}
                </button>

                {screenAvailable && (
                    <button
                        type="button"
                        className={styles.controlBtn}
                        onClick={handleScreen}
                        aria-label="Toggle screen share"
                    >
                        {screen ? <ScreenShareIcon /> : <StopScreenShareIcon />}
                    </button>
                )}

                <Badge badgeContent={newMessages} max={99} color="warning">
                    <button
                        type="button"
                        className={styles.controlBtn}
                        onClick={toggleChat}
                        aria-label="Toggle chat"
                    >
                        <ChatIcon />
                    </button>
                </Badge>

                <button
                    type="button"
                    className={`${styles.controlBtn} ${styles.endCallBtn}`}
                    onClick={handleEndCall}
                    aria-label="End call"
                >
                    <CallEndIcon />
                </button>
            </div>
        </div>
    );
}
