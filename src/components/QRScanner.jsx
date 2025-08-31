import React, { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "./ui/card";
import { toast } from "react-toastify";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useContract } from "../context/ContractContext";

const QRScanner = () => {
  const { contract } = useContract();
  const scannerRef = useRef(null);
  const [medicine, setMedicine] = useState(null);
  const [manualCode, setManualCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const extractCode = (raw) => {
    try {
      const url = raw.trim();
      if (url.includes("/")) {
        return url.split("/").pop();
      }
      return url;
    } catch {
      return raw;
    }
  };

  const fetchMedicine = async (code) => {
    if (!contract) return toast.error("⚠️ Contract not loaded");

    setLoading(true);
    setErrorMsg("");
    setMedicine(null);

    try {
      const batchId = extractCode(code);
      const med = await contract.getMedicine(batchId);

      const [id, name, manufacturer, mfg, exp, addedBy, exists] = med;

      if (!exists || name === "") {
        setErrorMsg("❌ No valid medicine found for entered code.");
        return;
      }

      setMedicine({
        batchId: id,
        name,
        manufacturer,
        mfgDate: mfg,
        expDate: exp,
      });
      toast.success("✅ Medicine Verified");
    } catch (err) {
      console.error(err);
      setErrorMsg("❌ Error fetching medicine.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!contract) return;

    const scanner = new Html5QrcodeScanner("qr-reader", {
      fps: 10,
      qrbox: 250,
    });

    scanner.render(
      async (decodedText) => {
        await fetchMedicine(decodedText);
        scanner.clear();
      },
      (error) => {
        console.warn("Scan error:", error);
      }
    );

    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [contract]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white p-6">
      <h2 className="text-3xl font-bold mb-6 text-center text-blue-800 dark:text-blue-300">
        Scan QR or Enter Code to Verify Medicine
      </h2>

      <div id="qr-reader" className="mx-auto max-w-md rounded-lg shadow-lg" />

      <div className="mt-6 text-center">
        <p className="mb-2 font-medium text-gray-700 dark:text-gray-200">
          OR enter code manually:
        </p>
        <div className="flex justify-center gap-2">
          <Input
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value);
              setErrorMsg("");
              setMedicine(null);
            }}
            placeholder="Enter Batch ID"
            className="max-w-sm"
          />
          <Button onClick={() => fetchMedicine(manualCode)} disabled={loading}>
            {loading ? "Checking..." : "Check"}
          </Button>
        </div>
      </div>

      {medicine && (
        <Card className="mt-10 max-w-xl mx-auto shadow-2xl border border-blue-200 bg-white/80 dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-blue-800 dark:text-blue-300">
              {medicine.name}
            </CardTitle>
            <CardDescription className="text-green-600 dark:text-green-400">
              ✅ Verified Batch: {medicine.batchId}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>
              <strong>Manufacturer:</strong> {medicine.manufacturer}
            </p>
            <p>
              <strong>Mfg Date:</strong> {medicine.mfgDate}
            </p>
            <p>
              <strong>Exp Date:</strong> {medicine.expDate}
            </p>
          </CardContent>
        </Card>
      )}

      {!loading && !medicine && errorMsg && (
        <p className="text-center mt-6 text-red-600 font-medium">{errorMsg}</p>
      )}
    </div>
  );
};

export default QRScanner;
