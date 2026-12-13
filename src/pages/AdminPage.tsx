import { useState } from "react";
import { resetGame } from "../api";
import "./AccountPage.css"; // To be replaced with Admin CSS Page

type AdminPageProps = {
    onBack: () => void;
};

function AdminPage({ onBack }: AdminPageProps) {
    const [resetting, setReset] = useState(false);
    const [resetError, setResetError] = useState("");

    const handleReset = async() => {
        setReset(true);
        try {
          await resetGame();
        }
        catch (error: any) {
          setResetError(error.message);
        } finally {
          setReset(false);
        }
    }

    return (
        <main className="account-page">
            <header>
                <button onClick={onBack}>Back to game</button>
                <h1>Admin Page</h1>
            </header>

            <section className="account-info">
              <button onClick={handleReset} disabled={resetting}>
                {resetting ? "Resetting Game..." : "Reset Game"}
              </button>
              {resetError && <p className="account-error"> { resetError } </p>}
            </section>
        </main>
    );
}

export default AdminPage;