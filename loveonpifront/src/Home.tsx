import { useEffect, useState } from "react";
import PiLogin from "./PiLogin"; // assicurati che il path sia corretto
import { NavLink } from "react-router-dom";

const Home = () => {
  const [username, setUsername] = useState(localStorage.getItem("pi_username") || "");

  useEffect(() => {
    const stored = localStorage.getItem("pi_username");
    if (stored) setUsername(stored);
  }, []);

  return (
    <div style={{ paddingTop: "40px", textAlign: "center", color: "cyan" }}>
      <h1 style={{ fontSize: "1.5rem" }}>
        Welcome to <span style={{ color: "yellow" }}>LoveOnPi</span>
      </h1>

      <img
        src={`${process.env.PUBLIC_URL}/icons/logox.png`}
        alt="Love On Pi Logo"
        style={{ height: "120px", margin: "20px auto", display: "block", filter: "drop-shadow(0 0 10px yellow)" }}
      />

      <h1 style={{ fontSize: "1.2rem" }}>
        the first gadget market themed on Pi in the Pi Network circuit!
      </h1>

      {username ? (
        <>
          <p style={{ color: "lime", fontWeight: "bold", marginTop: "20px" }}>
            Hey, @{username}
          </p>

          {username === "erpizzaolo" && (
            <NavLink to="/admin">
              <button className="neon-button" style={{ marginTop: "20px" }}>
                Admin Panel
              </button>
            </NavLink>
          )}
        </>
      ) : (
        <PiLogin onLogin={setUsername} />
      )}
    </div>
  );
};

export default Home;
