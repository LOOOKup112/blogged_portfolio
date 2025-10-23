// src/Navbar.js
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "./navbar.css";
import { useStorage } from "../../hooks/useStorage";

const Navbar = () => {
  const { getToken } = useStorage()
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation()
  const handleLogin = () => {
    setOpen(false);
    navigate("/login");
  };
  const token = getToken()
  const handleLogout = () => {
    setIsLoggedIn(false);
    setOpen(false);
    localStorage.removeItem('token')
    navigate('/')
  };

  useEffect(() => {
    if(token && !isLoggedIn) {
      setIsLoggedIn(true)
    }
  }, [token, isLoggedIn])
  return (
    <nav className="navbar">
      <button
        className="navbar__toggle"
        aria-label="Toggle navigation"
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>
      <div className={`navbar__links ${open ? "open" : ""}`}>
        {
          (pathname !== '/' || isLoggedIn) &&
             <a href="/">Home</a>
        }
        {/* <a href="/about">About</a> */}
        {/* add more links as needed */}
        {isLoggedIn ? (
          <button className="navbar__btn" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <button className="navbar__btn" onClick={handleLogin}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
