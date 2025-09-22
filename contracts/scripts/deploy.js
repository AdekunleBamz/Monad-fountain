const hre = require("hardhat");

async function main() {
  console.log("Deploying MonadFountain contract...");
  
  // MON token address on Monad testnet (you'll need to replace this with the actual address)
  const MON_TOKEN_ADDRESS = process.env.MON_TOKEN_ADDRESS || "0x0000000000000000000000000000000000000000";
  
  if (MON_TOKEN_ADDRESS === "0x0000000000000000000000000000000000000000") {
    console.error("Please set MON_TOKEN_ADDRESS environment variable with the actual MON token address");
    process.exit(1);
  }

  const MonadFountain = await hre.ethers.getContractFactory("MonadFountain");
  const monadFountain = await MonadFountain.deploy(MON_TOKEN_ADDRESS);

  await monadFountain.waitForDeployment();

  const address = await monadFountain.getAddress();
  console.log("MonadFountain deployed to:", address);
  console.log("MON Token address:", MON_TOKEN_ADDRESS);
  
  // Get badge contract address
  const badgeAddress = await monadFountain.badgeContract();
  console.log("FountainBadges deployed to:", badgeAddress);

  // Verify deployment
  console.log("Contract verification:");
  console.log("- MON token address:", await monadFountain.getMonTokenAddress());
  console.log("- Base faucet amount:", await monadFountain.BASE_FAUCET_AMOUNT());
  console.log("- Max claims per day:", await monadFountain.MAX_CLAIMS_PER_DAY());

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    monadFountain: address,
    fountainBadges: badgeAddress,
    monToken: MON_TOKEN_ADDRESS,
    timestamp: new Date().toISOString(),
  };

  console.log("\nDeployment successful!");
  console.log("Deployment info:", JSON.stringify(deploymentInfo, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
