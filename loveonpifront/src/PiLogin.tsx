import { useEffect } from "react";

declare global {
  interface Window {
    Pi: any;
  }
}

const PiLogin = ({ onLogin }: { onLogin: (username: string) => void }) => {
  useEffect(() => {
    if (window.Pi) {
      window.Pi.init({ version: '2.0', sandbox: false });
    }
  }, []);

  const handleLogin = () => {
    if (!window.Pi) {
      alert("Pi SDK non disponibile. Apri con Pi Browser.");
      return;
    }

    const scopes = ['username'];

    window.Pi.authenticate(scopes, (payment: any) => {
      console.log("Pagamento incompleto:", payment);
    })
    .then((auth: any) => {
      console.log("Login OK:", auth);
      onLogin(auth.user.username);
      localStorage.setItem('pi_username', auth.user.username);
    })
    .catch((err: any) => {
      console.error("Errore login:", err);
      alert("Errore nel login: " + err.message);
    });
  };

  return (
    <div>
      <button className="neon-button" onClick={handleLogin}>Pi Login</button>
      <p style={{ fontSize: "0.9rem", color: "white", marginTop: "8px" }}>
        Access with Pi Browser
      </p>
    </div>
  );
};

export default PiLogin;
