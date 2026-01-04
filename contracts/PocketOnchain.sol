// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PocketOnchain is ReentrancyGuard {
    using ECDSA for bytes32;

    struct Pocket {
        address creator;
        address token; // address(0) for native ETH
        uint256 amount;
        address ephemeralAddress; // The address derived from the password
        bool claimed;
    }

    uint256 public nextPocketId;
    mapping(uint256 => Pocket) public pockets;

    event PocketCreated(uint256 indexed pocketId, address indexed creator, address token, uint256 amount, address ephemeralAddress);
    event PocketClaimed(uint256 indexed pocketId, address indexed receiver, uint256 amount);

    function createPocket(address _token, uint256 _amount, address _ephemeralAddress) external payable nonReentrant {
        if (_token == address(0)) {
            require(msg.value == _amount, "Incorrect ETH amount");
        } else {
            require(msg.value == 0, "Native ETH sent with token pocket");
            IERC20(_token).transferFrom(msg.sender, address(this), _amount);
        }

        uint256 pocketId = nextPocketId++;
        pockets[pocketId] = Pocket({
            creator: msg.sender,
            token: _token,
            amount: _amount,
            ephemeralAddress: _ephemeralAddress,
            claimed: false
        });

        emit PocketCreated(pocketId, msg.sender, _token, _amount, _ephemeralAddress);
    }

    function claimPocket(uint256 _pocketId, bytes calldata _signature) external nonReentrant {
        Pocket storage pocket = pockets[_pocketId];
        require(!pocket.claimed, "Already claimed");
        require(pocket.amount > 0, "Pocket doesn't exist");

        // The receiver signs their own address to prevent front-running
        bytes32 messageHash = keccak256(abi.encodePacked(msg.sender, _pocketId)).toEthSignedMessageHash();
        address recoveredAddress = messageHash.recover(_signature);

        require(recoveredAddress == pocket.ephemeralAddress, "Invalid signature/password");

        pocket.claimed = true;
        uint256 amount = pocket.amount;

        if (pocket.token == address(0)) {
            (bool success, ) = msg.sender.call{value: amount}("");
            require(success, "ETH transfer failed");
        } else {
            IERC20(pocket.token).transfer(msg.sender, amount);
        }

        emit PocketClaimed(_pocketId, msg.sender, amount);
    }

    // Emergency withdrawal or cancellation could be added here, but for "fully decentralized" 
    // we might want it to be trustless (maybe with a timeout for creator to reclaim?)
    function cancelPocket(uint256 _pocketId) external nonReentrant {
        Pocket storage pocket = pockets[_pocketId];
        require(msg.sender == pocket.creator, "Only creator");
        require(!pocket.claimed, "Already claimed");
        
        pocket.claimed = true; // Mark as claimed so it's void
        uint256 amount = pocket.amount;

        if (pocket.token == address(0)) {
            (bool success, ) = msg.sender.call{value: amount}("");
            require(success, "ETH transfer failed");
        } else {
            IERC20(pocket.token).transfer(msg.sender, amount);
        }
    }
}
