import React, { createContext, useEffect, useState, useContext } from "react";

// ✅ First, declare the context
export const ManufacturerContext = createContext();

// ✅ Then create the hook
export const useManufacturer = () => useContext(ManufacturerContext);

export const ManufacturerProvider = ({ children }) => {
  const [manufacturer, setManufacturer] = useState(null);

  const connect = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setManufacturer(accounts[0]);
    }
  };

  useEffect(() => {
    connect(); // Auto-connect on page load
  }, []);

  return (
    <ManufacturerContext.Provider value={{ manufacturer, connect }}>
      {children}
    </ManufacturerContext.Provider>
  );
};
