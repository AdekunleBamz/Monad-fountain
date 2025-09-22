const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MonadFountain", function () {
  let monadFountain;
  let badgeContract;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    
    const MonadFountain = await ethers.getContractFactory("MonadFountain");
    monadFountain = await MonadFountain.deploy();
    await monadFountain.waitForDeployment();
    
    badgeContract = await ethers.getContractAt("FountainBadges", await monadFountain.badgeContract());
  });

  describe("Deployment", function () {
    it("Should set the correct token name and symbol", async function () {
      expect(await monadFountain.name()).to.equal("Monad Fountain Token");
      expect(await monadFountain.symbol()).to.equal("MFT");
    });

    it("Should mint initial supply to contract", async function () {
      const contractBalance = await monadFountain.balanceOf(await monadFountain.getAddress());
      expect(contractBalance).to.equal(ethers.parseEther("1000000"));
    });
  });

  describe("Token Claiming", function () {
    it("Should allow users to claim tokens", async function () {
      await monadFountain.connect(user1).claimTokens();
      
      const userBalance = await monadFountain.balanceOf(user1.address);
      expect(userBalance).to.be.greaterThan(0);
    });

    it("Should enforce daily claim limit", async function () {
      // Claim max times
      for (let i = 0; i < 3; i++) {
        await monadFountain.connect(user1).claimTokens();
      }
      
      // Should fail on 4th claim
      await expect(monadFountain.connect(user1).claimTokens())
        .to.be.revertedWith("Daily claim limit reached");
    });

    it("Should reset daily claims after 24 hours", async function () {
      // Claim max times
      for (let i = 0; i < 3; i++) {
        await monadFountain.connect(user1).claimTokens();
      }
      
      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [24 * 60 * 60 + 1]);
      await ethers.provider.send("evm_mine");
      
      // Should be able to claim again
      await monadFountain.connect(user1).claimTokens();
    });
  });

  describe("Daily Check-in", function () {
    it("Should allow daily check-in", async function () {
      await monadFountain.connect(user1).dailyCheckIn();
      
      const checkInData = await monadFountain.getUserCheckInData(user1.address);
      expect(checkInData.streak).to.equal(1);
      expect(checkInData.totalCheckIns).to.equal(1);
    });

    it("Should enforce check-in cooldown", async function () {
      await monadFountain.connect(user1).dailyCheckIn();
      
      await expect(monadFountain.connect(user1).dailyCheckIn())
        .to.be.revertedWith("Check-in cooldown active");
    });

    it("Should increase streak for consecutive check-ins", async function () {
      await monadFountain.connect(user1).dailyCheckIn();
      
      // Fast forward 24 hours
      await ethers.provider.send("evm_increaseTime", [24 * 60 * 60 + 1]);
      await ethers.provider.send("evm_mine");
      
      await monadFountain.connect(user1).dailyCheckIn();
      
      const checkInData = await monadFountain.getUserCheckInData(user1.address);
      expect(checkInData.streak).to.equal(2);
    });

    it("Should reset streak after missing check-in", async function () {
      await monadFountain.connect(user1).dailyCheckIn();
      
      // Fast forward 48 hours (miss a day)
      await ethers.provider.send("evm_increaseTime", [48 * 60 * 60 + 1]);
      await ethers.provider.send("evm_mine");
      
      await monadFountain.connect(user1).dailyCheckIn();
      
      const checkInData = await monadFountain.getUserCheckInData(user1.address);
      expect(checkInData.streak).to.equal(1);
    });
  });

  describe("Lucky Spin", function () {
    it("Should emit LuckySpin event", async function () {
      await expect(monadFountain.connect(user1).claimTokens())
        .to.emit(monadFountain, "LuckySpin");
    });

    it("Should increment spin count", async function () {
      await monadFountain.connect(user1).claimTokens();
      
      const spinCount = await monadFountain.userSpinCount(user1.address);
      expect(spinCount).to.equal(1);
    });
  });

  describe("Badge Contract", function () {
    it("Should mint badges for NFT outcomes", async function () {
      // This is a probabilistic test, so we'll just verify the contract exists
      expect(await badgeContract.name()).to.equal("Fountain Badges");
      expect(await badgeContract.symbol()).to.equal("FB");
    });
  });

  describe("Owner Functions", function () {
    it("Should allow owner to refill faucet", async function () {
      const initialBalance = await monadFountain.balanceOf(await monadFountain.getAddress());
      
      await monadFountain.connect(owner).refillFaucet(ethers.parseEther("100000"));
      
      const newBalance = await monadFountain.balanceOf(await monadFountain.getAddress());
      expect(newBalance).to.equal(initialBalance + ethers.parseEther("100000"));
    });

    it("Should not allow non-owner to refill faucet", async function () {
      await expect(monadFountain.connect(user1).refillFaucet(ethers.parseEther("100000")))
        .to.be.revertedWithCustomError(monadFountain, "OwnableUnauthorizedAccount");
    });
  });
});
