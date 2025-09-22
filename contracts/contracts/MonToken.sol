// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MonToken
 * @dev Simple ERC20 token for Monad testnet testing
 */
contract MonToken is ERC20, Ownable {
    
    constructor() ERC20("Monad Token", "MON") Ownable(msg.sender) {
        // Mint initial supply to deployer
        _mint(msg.sender, 1000000 * 10**18); // 1M tokens
    }
    
    /**
     * @dev Mint tokens to any address (for testing purposes)
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Faucet function for easy testing
     */
    function faucet(address to, uint256 amount) external {
        require(amount <= 1000 * 10**18, "Maximum 1000 tokens per faucet call");
        _mint(to, amount);
    }
}
