const hre = require("hardhat");

async function main() {
  console.log("Testing MonadFountain contract functionality...");

  // Get the deployed contracts
  const fountainAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const monTokenAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  const MonadFountain = await hre.ethers.getContractFactory("MonadFountain");
  const fountain = MonadFountain.attach(fountainAddress);

  const MonToken = await hre.ethers.getContractFactory("MonToken");
  const monToken = MonToken.attach(monTokenAddress);

  // Get test accounts
  const [owner, user1, user2] = await hre.ethers.getSigners();
  console.log("Testing with accounts:");
  console.log("- Owner:", owner.address);
  console.log("- User1:", user1.address);
  console.log("- User2:", user2.address);

  // Test 1: Check fountain balance
  console.log("\n=== Test 1: Check Fountain Balance ===");
  const fountainBalance = await monToken.balanceOf(fountainAddress);
  console.log("Fountain MON balance:", hre.ethers.formatEther(fountainBalance), "MON");

  // Test 2: Check user balances
  console.log("\n=== Test 2: Check User Balances ===");
  const user1Balance = await monToken.balanceOf(user1.address);
  const user2Balance = await monToken.balanceOf(user2.address);
  console.log("User1 MON balance:", hre.ethers.formatEther(user1Balance), "MON");
  console.log("User2 MON balance:", hre.ethers.formatEther(user2Balance), "MON");

  // Test 3: Try to claim tokens
  console.log("\n=== Test 3: Claim Tokens ===");
  try {
    const claimTx = await fountain.connect(user1).claimTokens();
    await claimTx.wait();
    console.log("✅ User1 successfully claimed tokens!");
    
    const newUser1Balance = await monToken.balanceOf(user1.address);
    console.log("User1 new MON balance:", hre.ethers.formatEther(newUser1Balance), "MON");
  } catch (error) {
    console.log("❌ Claim failed:", error.message);
  }

  // Test 4: Check claim status
  console.log("\n=== Test 4: Check Claim Status ===");
  try {
    const claimStatus = await fountain.getUserClaimStatus(user1.address);
    console.log("User1 claim status:");
    console.log("- Last claim:", new Date(Number(claimStatus[0]) * 1000).toISOString());
    console.log("- Claims today:", claimStatus[1].toString());
    console.log("- Claims remaining:", claimStatus[2].toString());
  } catch (error) {
    console.log("❌ Failed to get claim status:", error.message);
  }

  // Test 5: Try daily check-in
  console.log("\n=== Test 5: Daily Check-in ===");
  try {
    const checkInTx = await fountain.connect(user1).dailyCheckIn();
    await checkInTx.wait();
    console.log("✅ User1 successfully checked in!");
    
    const checkInData = await fountain.getUserCheckInData(user1.address);
    console.log("User1 check-in data:");
    console.log("- Streak:", checkInData.streak.toString());
    console.log("- Total check-ins:", checkInData.totalCheckIns.toString());
  } catch (error) {
    console.log("❌ Daily check-in failed:", error.message);
  }

  // Test 6: Check final balances
  console.log("\n=== Test 6: Final Balances ===");
  const finalUser1Balance = await monToken.balanceOf(user1.address);
  const finalFountainBalance = await monToken.balanceOf(fountainAddress);
  console.log("User1 final MON balance:", hre.ethers.formatEther(finalUser1Balance), "MON");
  console.log("Fountain final MON balance:", hre.ethers.formatEther(finalFountainBalance), "MON");

  console.log("\n=== Contract Test Complete ===");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
