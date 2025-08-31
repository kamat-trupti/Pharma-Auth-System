import React, { useState } from "react";
import { useContract } from "../context/ContractContext";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "react-toastify";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

const AddMedicine = () => {
  const { contract } = useContract();
  const [medicine, setMedicine] = useState({
    batchId: "",
    name: "",
    manufacturer: "",
    mfgDate: "",
    expDate: "",
  });

  const [generatedQR, setGeneratedQR] = useState("");

  const handleChange = (e) => {
    setMedicine({ ...medicine, [e.target.name]: e.target.value });
  };

  const handleAdd = async () => {
    const { batchId, name, manufacturer, mfgDate, expDate } = medicine;

    if (!batchId || !name || !manufacturer || !mfgDate || !expDate) {
      toast.error("❌ Please fill in all fields");
      return;
    }

    if (!contract) {
      toast.error("⚠️ Smart contract not loaded");
      return;
    }

    const confirm = window.confirm(`Are you sure you want to add "${name}" to the blockchain?`);
    if (!confirm) return;

    try {
      const tx = await contract.addMedicine(batchId, name, manufacturer, mfgDate, expDate);
      await tx.wait();

      toast.success("✅ Medicine added to blockchain");
      setGeneratedQR(`${window.location.origin}/scan/${batchId}`);
    } catch (err) {
      console.error("Add Medicine Error:", err);
      toast.error("❌ Failed to add medicine. You may not be authorized.");
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById("med-qr");
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `${medicine.batchId}_qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white p-6">
      <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 shadow-lg rounded-xl p-8 space-y-6">
        <h2 className="text-2xl font-bold text-center text-blue-700 dark:text-blue-300">
          ➕ Add New Medicine
        </h2>

        {["batchId", "name", "manufacturer", "mfgDate", "expDate"].map((field) => (
          <Input
            key={field}
            name={field}
            type={field.includes("Date") ? "date" : "text"}
            placeholder={
              field === "batchId"
                ? "Batch ID"
                : field[0].toUpperCase() + field.slice(1)
            }
            value={medicine[field]}
            onChange={handleChange}
            className="w-full"
          />
        ))}

        <Button onClick={handleAdd} className="w-full bg-blue-600 hover:bg-blue-700">
          Submit to Blockchain
        </Button>

        {generatedQR && (
          <div className="text-center mt-6">
            <p className="mb-2 font-semibold text-green-700 dark:text-green-300">
              ✅ QR Generated for {medicine.batchId}
            </p>
            <QRCodeCanvas id="med-qr" value={generatedQR} size={180} />
            <div className="mt-3">
              <Button onClick={downloadQR} className="bg-green-600 hover:bg-green-700">
                ⬇️ Download QR
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddMedicine;
