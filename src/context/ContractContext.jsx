import React, { createContext, useEffect, useState, useContext } from "react";
import { ethers } from "ethers";
import abi from "../abi/MedicineTrack.json";

export const ContractContext = createContext();

export const ContractProvider = ({ children }) => {
  const [contract, setContract] = useState(null);
  const [signer, setSigner] = useState(null);
  const [provider, setProvider] = useState(null);

  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Change for production

  useEffect(() => {
    const loadContract = async () => {
      if (window.ethereum) {
        try {
          const newProvider = new ethers.BrowserProvider(window.ethereum);
          const newSigner = await newProvider.getSigner();
          const contractInstance = new ethers.Contract(
            contractAddress,
            abi.abi,
            newSigner
          );
          setProvider(newProvider);
          setSigner(newSigner);
          setContract(contractInstance);
        } catch (err) {
          console.error("⚠️ Failed to load contract:", err);
        }
      } else {
        console.warn("⚠️ MetaMask not detected");
      }
    };

    loadContract();
  }, []);

  return (
    <ContractContext.Provider value={{ contract, signer, provider }}>
      {children}
    </ContractContext.Provider>
  );
};

// ✅ Custom hook for convenience
export const useContract = () => useContext(ContractContext);
