// src/components/RegisterManufacturer.jsx
import React, { useState } from "react";
import { useContract } from "../context/ContractContext";
import { toast } from "react-toastify";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

const RegisterManufacturer = () => {
  const { contract } = useContract();
  const [address, setAddress] = useState("");

  const handleAuthorize = async () => {
    if (!contract || !address) {
      toast.error("❌ Provide valid address & ensure contract is loaded");
      return;
    }

    try {
      const tx = await contract.authorizeManufacturer(address);
      await tx.wait();
      toast.success(`✅ Manufacturer ${address} authorized`);
      setAddress("");
    } catch (err) {
      console.error("Authorization error:", err);
      toast.error("❌ Failed to authorize manufacturer");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-white dark:bg-gray-900 text-black dark:text-white">
      <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-4 text-blue-700 dark:text-blue-300">
          🔐 Register Manufacturer
        </h2>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400 text-center">
          Only the contract owner can authorize a manufacturer to add medicines.
        </p>

        <Input
          type="text"
          placeholder="Enter Manufacturer Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="mb-4"
        />

        <Button onClick={handleAuthorize} className="w-full bg-yellow-600 hover:bg-yellow-700">
          ✅ Authorize Manufacturer
        </Button>
      </div>
    </div>
  );
};

export default RegisterManufacturer;
