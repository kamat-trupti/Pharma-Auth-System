// src/components/Navbar.jsx
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";

export default function Navbar({ toggleDarkMode, isDarkMode }) {
  const [wallet, setWallet] = useState(null);

  const connectWallet = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setWallet(accounts[0]);
    } else {
      alert("MetaMask not detected!");
    }
  };

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      setWallet(window.ethereum.selectedAddress);
    }
  }, []);

  return (
    <div className="flex items-center justify-between px-6 py-3 shadow bg-white dark:bg-gray-900 dark:text-white">
      <h1 className="text-xl font-bold text-blue-700 dark:text-blue-300">MediSure</h1>
      <div className="flex gap-4 items-center">
        <Link to="/" className="hover:underline">Home</Link>
        <Link to="/add" className="hover:underline">Add</Link>
        <Link to="/scan" className="hover:underline">Scan</Link>
        <Button onClick={toggleDarkMode} className="ml-2">
          {isDarkMode ? "☀️ Light" : "🌙 Dark"}
        </Button>
        <Button onClick={connectWallet} className="ml-4">
          {wallet ? `${wallet.slice(0, 6)}...${wallet.slice(-4)}` : "Connect Wallet"}
        </Button>
      </div>
    </div>
  );
}
