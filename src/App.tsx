import { playUiSound } from "./sounds";
import { useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Navigate, Route, Routes, useNavigate } from "react-router";

import { supabase } from "./lib/supabase";
import LoginPage from "./pages/LoginPage";
import GamePage from "./pages/GamePage/GamePage";
import AccountPage from "./pages/AccountPage";
import SignUpPage from "./pages/SignUpPage";
import AdminPage from "./pages/AdminPage";
import { me, getNation, getMessages } from "./api";
import type { Nation } from "./types/Nation";
import type { Message } from "./types/Messages";
import type { Player } from "./types/Player";

function App() {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    const [nation, setNation] = useState<Nation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [user, setUser] = useState<Player | null>(null);

    const navigate = useNavigate();
    const authUserId = session?.user.id ?? null;
    const currentAuthUserId = useRef<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        let receivedAuthEvent = false;

        const updateSession = (nextSession: Session | null) => {
            const nextAuthUserId = nextSession?.user.id ?? null;

            if (currentAuthUserId.current !== nextAuthUserId) {
                currentAuthUserId.current = nextAuthUserId;
                setNation(null);
                setMessages([]);
                setUser(null);
            }

            setSession(nextSession);
        };

        supabase.auth.getSession().then(({ data }) => {
            if (!cancelled && !receivedAuthEvent) {
                updateSession(data.session);
                setLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (cancelled) return;

                receivedAuthEvent = true;
                updateSession(session);
                setLoading(false);
            }
        );

        return () => {
            cancelled = true;
            subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!authUserId) {
            return;
        }

        let cancelled = false;

        const loadUser = async () => {
            try {
                const nextUser = await me();

                if (cancelled) return;
                setUser(nextUser);

                if (nextUser.nation) {
                    const [nextNation, messageResponse] = await Promise.all([
                        getNation(nextUser.nation.name),
                        getMessages()
                    ]);

                    if (cancelled) return;
                    setNation(nextNation);
                    setMessages(messageResponse["result"]);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Failed to load user:", error);
                }
            }
        };

        void loadUser();

        return () => {
            cancelled = true;
        };
    }, [authUserId]);

    const playClickSound = () => {
        playUiSound("/click_default.wav");
    };

    if (loading) return <p>Loading...</p>;

    return (
        <Routes>
            <Route path="/" element={<Navigate to={authUserId ? "/home" : "/login"} replace />} />

            <Route
                path="/login"
                element={authUserId
                    ? <Navigate to="/home" replace />
                    : <LoginPage onSignup={() => navigate("/signup")} />}
            />

            <Route
                path="/signup"
                element={authUserId
                    ? <Navigate to="/home" replace />
                    : <SignUpPage onLogin={() => navigate("/login")} />}
            />

            <Route
                path="/home"
                element={authUserId ?
                  <GamePage
                    onAccount={() => {
                        playClickSound();
                        navigate("/account");
                    }} 
                    onAdmin={() => {
                        playClickSound();
                        navigate("/admin");
                    }}
                    nation={nation}
                    messages={messages}
                    user={user}
                  /> : <Navigate to="/login" replace />}
            />

            <Route
                path="/account"
                element={authUserId
                    ? <AccountPage user={user} onBack={() => {
                        playClickSound();
                        navigate("/home");
                    }} />
                    : <Navigate to="/login" replace />}
            />

            <Route
                path="/admin"
                element={user?.admin
                    ? <AdminPage onBack={() => {
                        playClickSound();
                        navigate("/home");
                    }} />
                    : <Navigate to="/home" replace />}
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;