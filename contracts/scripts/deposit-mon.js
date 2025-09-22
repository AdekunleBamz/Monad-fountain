const hre = require("hardhat");

async function main() {
  console.log("Depositing MON tokens into MonadFountain contract...");
  
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
  const DEPOSIT_AMOUNT = process.env.DEPOSIT_AMOUNT || "100"; // Default 100 MON tokens
  
  if (!CONTRACT_ADDRESS) {
    console.error("Please set CONTRACT_ADDRESS environment variable");
    process.exit(1);
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log("Depositing with account:", deployer.address);

  // Get the contract instance
  const MonadFountain = await hre.ethers.getContractFactory("MonadFountain");
  const contract = MonadFountain.attach(CONTRACT_ADDRESS);

  // Get MON token address
  const monTokenAddress = await contract.getMonTokenAddress();
  console.log("MON Token Address:", monTokenAddress);

  // Get MON token contract
  const MONToken = await hre.ethers.getContractFactory("IERC20");
  const monToken = MONToken.attach(monTokenAddress);

  // Check current balance
  const contractBalance = await monToken.balanceOf(CONTRACT_ADDRESS);
  console.log("Current contract balance:", hre.ethers.formatEther(contractBalance), "MON");

  // Check deployer balance
  const deployerBalance = await monToken.balanceOf(deployer.address);
  console.log("Deployer balance:", hre.ethers.formatEther(deployerBalance), "MON");

  const depositAmount = hre.ethers.parseEther(DEPOSIT_AMOUNT);
  
  if (deployerBalance < depositAmount) {
    console.error(`Insufficient MON balance. Need ${DEPOSIT_AMOUNT} MON, have ${hre.ethers.formatEther(deployerBalance)} MON`);
    console.log("Get MON test tokens from: https://faucet.monad.xyz/");
    process.exit(1);
  }

  // Approve contract to spend MON tokens
  console.log(`Approving ${DEPOSIT_AMOUNT} MON tokens...`);
  const approveTx = await monToken.approve(CONTRACT_ADDRESS, depositAmount);
  await approveTx.wait();
  console.log("Approval confirmed");

  // Deposit tokens using refillFaucet
  console.log(`Depositing ${DEPOSIT_AMOUNT} MON tokens...`);
  const depositTx = await contract.refillFaucet(depositAmount);
  await depositTx.wait();
  console.log("Deposit confirmed");

  // Check new balance
  const newContractBalance = await monToken.balanceOf(CONTRACT_ADDRESS);
  console.log("New contract balance:", hre.ethers.formatEther(newContractBalance), "MON");
  
  console.log("✅ MON tokens successfully deposited!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
