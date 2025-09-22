const hre = require("hardhat");

async function main() {
  console.log("Deploying MonToken and MonadFountain contracts...");

  // Deploy MON token first
  console.log("1. Deploying MonToken...");
  const MonToken = await hre.ethers.getContractFactory("MonToken");
  const monToken = await MonToken.deploy();
  await monToken.waitForDeployment();
  
  const monTokenAddress = await monToken.getAddress();
  console.log("MonToken deployed to:", monTokenAddress);

  // Deploy MonadFountain with MON token address
  console.log("2. Deploying MonadFountain...");
  const MonadFountain = await hre.ethers.getContractFactory("MonadFountain");
  const monadFountain = await MonadFountain.deploy(monTokenAddress);
  await monadFountain.waitForDeployment();

  const fountainAddress = await monadFountain.getAddress();
  console.log("MonadFountain deployed to:", fountainAddress);
  
  // Get badge contract address
  const badgeAddress = await monadFountain.badgeContract();
  console.log("FountainBadges deployed to:", badgeAddress);

  // Fund the fountain with MON tokens
  console.log("3. Funding the fountain with MON tokens...");
  const fundAmount = hre.ethers.parseEther("10000"); // 10,000 MON tokens
  await monToken.transfer(fountainAddress, fundAmount);
  console.log(`Funded fountain with ${hre.ethers.formatEther(fundAmount)} MON tokens`);

  // Verify deployment
  console.log("\n=== Deployment Verification ===");
  console.log("- MON Token address:", monTokenAddress);
  console.log("- MonadFountain address:", fountainAddress);
  console.log("- FountainBadges address:", badgeAddress);
  console.log("- MON token address in fountain:", await monadFountain.getMonTokenAddress());
  console.log("- Base faucet amount:", await monadFountain.BASE_FAUCET_AMOUNT());
  console.log("- Max claims per day:", await monadFountain.MAX_CLAIMS_PER_DAY());
  console.log("- Fountain MON balance:", hre.ethers.formatEther(await monToken.balanceOf(fountainAddress)), "MON");

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    monToken: monTokenAddress,
    monadFountain: fountainAddress,
    fountainBadges: badgeAddress,
    timestamp: new Date().toISOString(),
  };

  console.log("\n=== Deployment Successful! ===");
  console.log("Deployment info:", JSON.stringify(deploymentInfo, null, 2));
  
  console.log("\n=== Next Steps ===");
  console.log("1. Update app/.env.local with:");
  console.log(`   NEXT_PUBLIC_CONTRACT_ADDRESS=${fountainAddress}`);
  console.log("2. Start the frontend: cd ../app && npm run dev");
  console.log("3. Test the faucet functionality");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
