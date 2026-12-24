
import { useState } from "react";
import { useNavigate } from "react-router";
import { generateDiscordLink, me } from "../api";
import "./LoginPage.css";

type LinkDiscordPageProps = {
    onVerified: () => Promise<void>;
    onSkip: () => Promise<void>;
};

function LinkDiscordPage({ onVerified, onSkip }: LinkDiscordPageProps) {
    const navigate = useNavigate();

    const [linkingDiscord, setLinkingDiscord] = useState(false);
    const [checkingLink, setCheckingLink] = useState(false);
    const [skipping, setSkipping] = useState(false);

    const [discordCode, setDiscordCode] = useState<string | null>(null);
    const [discordExpiresAt, setDiscordExpiresAt] = useState<string | null>(null);

    const [error, setError] = useState("");

    const handleLinkDiscord = async () => {
        setLinkingDiscord(true);
        setError("");

        try {
            const response = await generateDiscordLink();

            setDiscordCode(response.code);
            setDiscordExpiresAt(response.expires_at);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to generate Discord linking code."
            );
        } finally {
            setLinkingDiscord(false);
        }
    };

    const handleVerifyLink = async () => {
        setCheckingLink(true);
        setError("");

        try {
            const user = await me();

            if (user.discord_id) {
                await onVerified();
                navigate("/home", { replace: true });
            } else {
                setError(
                    "Your Discord account hasn't been linked yet. Make sure you ran the command in the War Bot Discord server."
                );
            }
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to verify your Discord account."
            );
        } finally {
            setCheckingLink(false);
        }
    };

    const handleSkip = async () => {
        setSkipping(true);
        setError("");

        try {
            await onSkip();
            navigate("/home", { replace: true });
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to skip Discord linking."
            );
        } finally {
            setSkipping(false);
        }
    };

    return (
        <main className="login-page">
            <section className="login-form">
                <h1>Connect your Discord account</h1>

                <p className="discord-link-description">
                    Link your Discord account to your War Bot web account
                    to connect your game progress across both platforms.
                </p>

                {!discordCode ? (
                    <button
                        onClick={handleLinkDiscord}
                        disabled={linkingDiscord}
                    >
                        {linkingDiscord
                            ? "Generating code..."
                            : "Link Discord"}
                    </button>
                ) : (
                    <div className="discord-link-instructions">
                        <p>
                            Run this command in the War Bot Discord server:
                        </p>

                        <strong className="discord-link-code">
                            -link {discordCode}
                        </strong>

                        <p>
                            This code expires at{" "}
                            {new Date(discordExpiresAt!).toLocaleTimeString(
                                [],
                                {
                                    hour: "numeric",
                                    minute: "2-digit",
                                    hour12: true,
                                }
                            )}
                            .
                        </p>

                        <button
                            onClick={handleVerifyLink}
                            disabled={checkingLink}
                        >
                            {checkingLink
                                ? "Checking..."
                                : "I've linked my account"}
                        </button>
                    </div>
                )}

                {error && <p className="login-error">{error}</p>}

                <div className="link-discord-divider">
                    <span>OR</span>
                </div>

                <button
                    className="login-link"
                    onClick={handleSkip}
                    disabled={skipping || checkingLink || linkingDiscord}
                >
                    {skipping ? "Skipping..." : "Skip for now"}
                </button>
            </section>
        </main>
    );
}

export default LinkDiscordPage;