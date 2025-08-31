import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "../components/ui/card";
import { Plus, QrCode, ShieldCheck, Truck } from "lucide-react";
import { saveAs } from "file-saver";
import { sampleMedicines } from "../scripts/bulkUpload";
import { useContract } from "../context/ContractContext";
import QRCode from "qrcode";

const Home = () => {
  const { contract } = useContract();
  const [medicines, setMedicines] = useState([]);
  const navigate = useNavigate();

  const cards = [
    {
      icon: <Plus className="w-10 h-10 text-blue-600" />,
      title: "Add Medicine",
      description: "Add new medicine records to the blockchain.",
      route: "/add",
    },
    {
      icon: <QrCode className="w-10 h-10 text-green-600" />,
      title: "Scan QR",
      description: "Scan a QR code to fetch medicine info.",
      route: "/scan",
    },
    {
      icon: <ShieldCheck className="w-10 h-10 text-purple-600" />,
      title: "Verify Medicine",
      description: "Check authenticity of any medicine by code.",
      route: "/scan",
    },
    {
      icon: <Truck className="w-10 h-10 text-orange-500" />,
      title: "Track Movement",
      description: "Check medicine movement logs",
      route: "/movement",
    },
  ];

  const fetchMedicines = async () => {
    if (!contract) return;
    try {
      const meds = await contract.getAllMedicines();
      const formatted = meds.map((med) => ({
        batchId: med.batchId,
        name: med.name,
        manufacturer: med.manufacturer,
        mfgDate: med.mfgDate,
        expDate: med.expDate,
      }));
      setMedicines(formatted);
    } catch (err) {
      console.error("Failed to fetch medicines:", err);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [contract]);

  const exportToCSV = () => {
    if (medicines.length === 0) {
      toast.warning("No medicines to export");
      return;
    }

    const headers = ["Batch ID", "Name", "Manufacturer", "Mfg Date", "Exp Date"];
    const rows = medicines.map((med) => [
      med.batchId,
      med.name,
      med.manufacturer,
      med.mfgDate,
      med.expDate,
    ]);

    const csvContent = [headers, ...rows]
      .map((e) => e.map((x) => `"${x}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "medisure_medicines.csv");
  };

  const bulkUploadToBlockchain = async () => {
  if (!contract) {
    toast.error("⚠️ Contract not loaded");
    return;
  }

  const confirm = window.confirm("Do you want to start bulk upload?");
  if (!confirm) return;

  let successCount = 0;
  let skipCount = 0;

  // ✅ Get the last index from localStorage (defaults to 0)
  const lastIndex = parseInt(localStorage.getItem("bulkUploadIndex") || "0");
  const nextBatch = sampleMedicines.slice(lastIndex, lastIndex + 5);

  if (nextBatch.length === 0) {
    toast.info("🎉 All records have already been uploaded.");
    return;
  }

  for (const med of nextBatch) {
    try {
      const { batchId, name, manufacturer, mfgDate, expDate } = med;

      // ✅ Check if medicine exists
      let alreadyExists = false;
try {
  alreadyExists = await contract.medicineExists(batchId);
} catch (err) {
  console.error("Check failed for:", batchId, err);
  alreadyExists = false;
}

if (alreadyExists) {
  console.log(`⏭️ Skipped existing: ${batchId}`);
  skipCount++;
  continue;
}


      // ✅ Add medicine to blockchain
      const tx = await contract.addMedicine(batchId, name, manufacturer, mfgDate, expDate);
      await tx.wait();

      // ✅ Generate QR Code and download
      const qrData = `${window.location.origin}/scan/${batchId}`;
      const canvas = document.createElement("canvas");
      await QRCode.toCanvas(canvas, qrData);

      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${batchId}_qr.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });

      successCount++;
      toast.success(`✅ Added: ${name}`);
    } catch (err) {
      console.warn("❌ Failed to add:", med.name, err);
      toast.error(`❌ Failed to add ${med.name}`);
    }
  }

  // ✅ Save next index in localStorage
  localStorage.setItem("bulkUploadIndex", (lastIndex + 5).toString());

  toast.success(`🚀 Bulk upload complete. Added: ${successCount}, Skipped: ${skipCount}`);
  fetchMedicines();
};


  const authorizeSelf = async () => {
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const tx = await contract.authorizeManufacturer(accounts[0]);
      await tx.wait();
      toast.success("✅ You are now an authorized manufacturer!");
    } catch (err) {
      console.error("Authorization failed", err);
      toast.error("❌ Authorization failed");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white p-6 md:p-10">
      <h1 className="text-4xl font-bold text-center text-blue-700 dark:text-blue-300 mb-10">
        Welcome to MediSure
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {cards.map((card, index) => (
          <Card
            key={index}
            onClick={() => navigate(card.route)}
            className="hover:shadow-lg cursor-pointer transition duration-300 dark:bg-gray-800"
          >
            <CardHeader className="flex items-center justify-center">
              {card.icon}
            </CardHeader>
            <CardContent className="text-center">
              <CardTitle>{card.title}</CardTitle>
              <CardDescription>{card.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h2 className="text-2xl font-semibold">All Medicines</h2>
        <div className="flex gap-3 mt-4 md:mt-0">
          <Button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700">
            ⬇️ Download CSV
          </Button>
          <Button onClick={bulkUploadToBlockchain} className="bg-indigo-600 hover:bg-indigo-700">
            🚀 Bulk Upload
          </Button>
          <Button onClick={authorizeSelf} className="bg-yellow-600 hover:bg-yellow-700">
            🔓 Authorize Me
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
        {medicines.length > 0 ? (
          <div className="overflow-auto max-h-[400px]">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-200 dark:bg-gray-700">
                  <th className="p-2">Batch ID</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Manufacturer</th>
                  <th className="p-2">Mfg Date</th>
                  <th className="p-2">Exp Date</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((med, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-2">{med.batchId}</td>
                    <td className="p-2">{med.name}</td>
                    <td className="p-2">{med.manufacturer}</td>
                    <td className="p-2">{med.mfgDate}</td>
                    <td className="p-2">{med.expDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400">
            No medicines found on blockchain yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default Home;
