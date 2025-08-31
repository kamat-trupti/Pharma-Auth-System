import React, { useState } from "react";
import Papa from "papaparse";
import { useContract } from "../context/ContractContext";
import { Button } from "./ui/button";

const BulkUpload = () => {
  const { contract } = useContract();
  const [csvFile, setCsvFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setCsvFile(e.target.files[0]);
    setUploadStatus("");
    setError("");
  };

  const handleUpload = () => {
    if (!csvFile) {
      setError("Please select a CSV file first.");
      return;
    }

    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data;
        if (!contract) {
          setError("Smart contract not connected.");
          return;
        }

        try {
          for (const row of rows) {
            const {
              batchId,
              name,
              manufacturer,
              mfgDate,
              expDate
            } = row;

            if (!batchId || !name || !manufacturer || !mfgDate || !expDate) continue;

            const tx = await contract.addMedicine(
              batchId,
              name,
              manufacturer,
              mfgDate,
              expDate
            );
            await tx.wait();
          }
          setUploadStatus("✅ Bulk upload successful!");
        } catch (err) {
          console.error("Upload error:", err);
          setError(
            "❌ Error uploading data. Make sure you're an authorized manufacturer and the file is formatted correctly."
          );
        }
      },
      error: (err) => {
        console.error("Parsing error:", err);
        setError("❌ Error parsing CSV file.");
      },
    });
  };

  return (
    <div className="p-4 max-w-xl mx-auto bg-white shadow-lg rounded-xl mt-10 dark:bg-gray-900 dark:text-white">
      <h2 className="text-xl font-semibold mb-4 text-center">📦 Bulk Upload Medicines (CSV)</h2>

      <input
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="mb-4 w-full"
      />

      <Button onClick={handleUpload}>Upload</Button>

      {uploadStatus && (
        <div className="mt-4 text-green-700 font-medium">{uploadStatus}</div>
      )}
      {error && (
        <div className="mt-4 text-red-600 font-medium">{error}</div>
      )}
    </div>
  );
};

export default BulkUpload;
