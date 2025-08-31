// scripts/bulkUpload.js
const hre = require("hardhat");
const sampleMedicines = require("../src/data/sampleMedicines");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Using deployer:", deployer.address);

  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // 👈 Your deployed contract address
  const MedicineTrack = await hre.ethers.getContractFactory("MedicineTrack");
  const contract = await MedicineTrack.attach(contractAddress);

  let success = 0;
  let failed = 0;

  for (const med of sampleMedicines) {
    try {
      const tx = await contract.addMedicine(
        med.code,
        med.name,
        med.batchId,
        med.manufacturer,
        med.expiryDate,
        med.certificateUrl || ""
      );
      await tx.wait();
      console.log(`✅ Uploaded: ${med.name} (${med.code})`);
      success++;
    } catch (err) {
      console.warn(`⚠️ Failed to add ${med.code}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n🎉 Bulk upload complete: ${success} success, ${failed} failed.`);
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exit(1);
});
