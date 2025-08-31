import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ManufacturerProvider } from "./context/ManufacturerContext";
import { ContractProvider } from "./context/ContractContext";
import Home from "./components/Home";
import AddMedicine from "./components/AddMedicine";
import BulkUpload from "./components/BulkUpload";
import QRScanner from "./components/QRScanner";
import Navbar from "./components/Navbar";
import MovementHistory from "./components/MovementHistory"; // ✅ New import
import RegisterManufacturer from "./components/RegisterManufacturer";

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const newMode = !prev;
      localStorage.setItem("darkMode", newMode);
      return newMode;
    });
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  return (
    <Router>
      <ManufacturerProvider>
        <ContractProvider>
          <Navbar toggleDarkMode={toggleDarkMode} isDarkMode={isDarkMode} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/add" element={<AddMedicine />} />
            <Route path="/bulk" element={<BulkUpload />} />
            <Route path="/scan" element={<QRScanner />} />
            <Route path="/movement" element={<MovementHistory />} /> 
            <Route path="/register" element={<RegisterManufacturer />} />
          </Routes>
        </ContractProvider>
      </ManufacturerProvider>
    </Router>
  );
}
