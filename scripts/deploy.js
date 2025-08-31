const hre = require("hardhat");

async function main() {
  const MedicineTrack = await hre.ethers.getContractFactory("MedicineTrack");
  const medicineTrack = await MedicineTrack.deploy(); // ← deploy contract
  await medicineTrack.waitForDeployment(); // ← wait for deployment in ethers v6+

  console.log(`MedicineTrack deployed to: ${await medicineTrack.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
