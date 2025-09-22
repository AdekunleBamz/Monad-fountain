// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MonadFountain
 * @dev A fun testnet faucet with lucky spin mechanics and daily check-in rewards for MON test tokens
 */
contract MonadFountain is Ownable, ReentrancyGuard {
    
    // Lucky spin outcomes
    enum SpinOutcome {
        TryAgain,      // 0 - No bonus
        SmallBonus,    // 1 - 2x tokens
        BigBonus,      // 2 - 5x tokens
        MegaBonus,     // 3 - 10x tokens
        NFTBadge       // 4 - Mint NFT badge
    }
    
    // Daily check-in tracking
    struct CheckInData {
        uint256 lastCheckIn;
        uint256 streak;
        uint256 totalCheckIns;
    }
    
    // MON Token Interface
    IERC20 public immutable monToken;
    
    // Constants
    uint256 public constant BASE_FAUCET_AMOUNT = 100 * 10**18; // 0.1 MON tokens
    uint256 public constant DAILY_CHECKIN_BONUS = 50 * 10**18; // 0.05 MON tokens
    uint256 public constant MAX_CLAIMS_PER_DAY = 3;
    uint256 public constant CHECKIN_COOLDOWN = 24 hours;
    
    // Spin probabilities (out of 100)
    uint256 public constant TRY_AGAIN_PROB = 40;    // 40%
    uint256 public constant SMALL_BONUS_PROB = 30;  // 30%
    uint256 public constant BIG_BONUS_PROB = 20;    // 20%
    uint256 public constant MEGA_BONUS_PROB = 8;    // 8%
    uint256 public constant NFT_BADGE_PROB = 2;     // 2%
    
    // State variables
    mapping(address => uint256) public lastClaimTime;
    mapping(address => uint256) public claimsToday;
    mapping(address => CheckInData) public checkInData;
    mapping(address => uint256) public userSpinCount;
    
    // NFT Badge contract
    FountainBadges public badgeContract;
    
    // Events
    event TokensClaimed(address indexed user, uint256 amount);
    event LuckySpin(address indexed user, SpinOutcome outcome, uint256 bonusAmount);
    event DailyCheckIn(address indexed user, uint256 streak, uint256 bonusAmount);
    event BadgeMinted(address indexed user, uint256 tokenId);
    
    constructor(address _monToken) Ownable(msg.sender) {
        require(_monToken != address(0), "Invalid MON token address");
        monToken = IERC20(_monToken);
        
        // Deploy the NFT badge contract
        badgeContract = new FountainBadges();
    }
    
    /**
     * @dev Claim tokens from faucet with lucky spin
     */
    function claimTokens() external nonReentrant {
        address user = msg.sender;
        uint256 currentTime = block.timestamp;
        
        // Check daily claim limit
        if (block.timestamp - lastClaimTime[user] >= 24 hours) {
            claimsToday[user] = 0;
        }
        
        require(claimsToday[user] < MAX_CLAIMS_PER_DAY, "Daily claim limit reached");
        
        // Update claim tracking
        lastClaimTime[user] = currentTime;
        claimsToday[user]++;
        
        // Transfer base amount
        require(monToken.transfer(user, BASE_FAUCET_AMOUNT), "MON transfer failed");
        
        // Perform lucky spin
        SpinOutcome outcome = _performLuckySpin(user);
        uint256 bonusAmount = 0;
        
        if (outcome == SpinOutcome.SmallBonus) {
            bonusAmount = BASE_FAUCET_AMOUNT; // 2x total
            require(monToken.transfer(user, bonusAmount), "MON bonus transfer failed");
        } else if (outcome == SpinOutcome.BigBonus) {
            bonusAmount = BASE_FAUCET_AMOUNT * 4; // 5x total
            require(monToken.transfer(user, bonusAmount), "MON bonus transfer failed");
        } else if (outcome == SpinOutcome.MegaBonus) {
            bonusAmount = BASE_FAUCET_AMOUNT * 9; // 10x total
            require(monToken.transfer(user, bonusAmount), "MON bonus transfer failed");
        } else if (outcome == SpinOutcome.NFTBadge) {
            uint256 tokenId = badgeContract.mintBadge(user, userSpinCount[user]);
            emit BadgeMinted(user, tokenId);
        }
        
        userSpinCount[user]++;
        
        emit TokensClaimed(user, BASE_FAUCET_AMOUNT);
        emit LuckySpin(user, outcome, bonusAmount);
    }
    
    /**
     * @dev Daily check-in for streak rewards
     */
    function dailyCheckIn() external {
        address user = msg.sender;
        uint256 currentTime = block.timestamp;
        CheckInData storage data = checkInData[user];
        
        // Check if enough time has passed since last check-in
        require(currentTime - data.lastCheckIn >= CHECKIN_COOLDOWN, "Check-in cooldown active");
        
        // Update streak
        if (currentTime - data.lastCheckIn >= CHECKIN_COOLDOWN && 
            currentTime - data.lastCheckIn < CHECKIN_COOLDOWN * 2) {
            data.streak++;
        } else {
            data.streak = 1; // Reset streak if more than 48 hours
        }
        
        data.lastCheckIn = currentTime;
        data.totalCheckIns++;
        
        // Calculate streak bonus (up to 5x)
        uint256 streakMultiplier = data.streak > 5 ? 5 : data.streak;
        uint256 bonusAmount = DAILY_CHECKIN_BONUS * streakMultiplier;
        
        require(monToken.transfer(user, bonusAmount), "MON check-in transfer failed");
        
        emit DailyCheckIn(user, data.streak, bonusAmount);
    }
    
    /**
     * @dev Perform lucky spin and return outcome
     */
    function _performLuckySpin(address user) internal view returns (SpinOutcome) {
        uint256 random = uint256(keccak256(abi.encodePacked(
            block.timestamp,
            block.prevrandao,
            user,
            userSpinCount[user]
        ))) % 100;
        
        if (random < TRY_AGAIN_PROB) {
            return SpinOutcome.TryAgain;
        } else if (random < TRY_AGAIN_PROB + SMALL_BONUS_PROB) {
            return SpinOutcome.SmallBonus;
        } else if (random < TRY_AGAIN_PROB + SMALL_BONUS_PROB + BIG_BONUS_PROB) {
            return SpinOutcome.BigBonus;
        } else if (random < TRY_AGAIN_PROB + SMALL_BONUS_PROB + BIG_BONUS_PROB + MEGA_BONUS_PROB) {
            return SpinOutcome.MegaBonus;
        } else {
            return SpinOutcome.NFTBadge;
        }
    }
    
    /**
     * @dev Get user's check-in data
     */
    function getUserCheckInData(address user) external view returns (CheckInData memory) {
        return checkInData[user];
    }
    
    /**
     * @dev Get user's claim status
     */
    function getUserClaimStatus(address user) external view returns (
        uint256 lastClaim,
        uint256 claimsTodayCount,
        uint256 claimsRemaining
    ) {
        if (block.timestamp - lastClaimTime[user] >= 24 hours) {
            return (lastClaimTime[user], 0, MAX_CLAIMS_PER_DAY);
        }
        return (lastClaimTime[user], claimsToday[user], MAX_CLAIMS_PER_DAY - claimsToday[user]);
    }
    
    /**
     * @dev Get MON token balance of this contract
     */
    function getFaucetBalance() external view returns (uint256) {
        return monToken.balanceOf(address(this));
    }
    
    /**
     * @dev Get MON token balance of a user
     */
    function getUserBalance(address user) external view returns (uint256) {
        return monToken.balanceOf(user);
    }
    
    /**
     * @dev Deposit MON tokens to refill faucet (owner only)
     */
    function refillFaucet(uint256 amount) external onlyOwner {
        require(monToken.transferFrom(msg.sender, address(this), amount), "MON deposit failed");
    }
    
    /**
     * @dev Withdraw MON tokens from faucet (owner only)
     */
    function withdrawTokens(uint256 amount) external onlyOwner {
        require(monToken.transfer(msg.sender, amount), "MON withdrawal failed");
    }
    
    /**
     * @dev Get MON token address
     */
    function getMonTokenAddress() external view returns (address) {
        return address(monToken);
    }
}

/**
 * @title FountainBadges
 * @dev NFT badges for lucky spin winners
 */
contract FountainBadges is ERC721, Ownable {
    
    uint256 private _tokenIdCounter;
    mapping(uint256 => string) private _tokenURIs;
    
    constructor() ERC721("Fountain Badges", "FB") Ownable(msg.sender) {}
    
    function mintBadge(address to, uint256 spinCount) external returns (uint256) {
        require(msg.sender == address(this) || msg.sender == owner(), "Not authorized");
        
        uint256 tokenId = _tokenIdCounter++;
        _safeMint(to, tokenId);
        
        // Set badge metadata based on spin count
        string memory badgeType = _getBadgeType(spinCount);
        _tokenURIs[tokenId] = string(abi.encodePacked(
            "https://monad-fountain.com/api/badge/",
            badgeType,
            "/",
            _toString(tokenId)
        ));
        
        return tokenId;
    }
    
    function _getBadgeType(uint256 spinCount) internal pure returns (string memory) {
        if (spinCount == 1) return "first-spin";
        if (spinCount == 10) return "lucky-ten";
        if (spinCount == 50) return "spin-master";
        if (spinCount == 100) return "legendary-spinner";
        return "lucky-winner";
    }
    
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(ownerOf(tokenId) != address(0), "Token does not exist");
        return _tokenURIs[tokenId];
    }
    
    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}
