export const POCKET_ABI = [
    {
        "inputs": [
            { "internalType": "address", "name": "_token", "type": "address" },
            { "internalType": "uint256", "name": "_amount", "type": "uint256" },
            { "internalType": "address", "name": "_ephemeralAddress", "type": "address" }
        ],
        "name": "createPocket",
        "outputs": [],
        "stateMutability": "payable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_pocketId", "type": "uint256" },
            { "internalType": "bytes", "name": "_signature", "type": "bytes" }
        ],
        "name": "claimPocket",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "name": "pockets",
        "outputs": [
            { "internalType": "address", "name": "creator", "type": "address" },
            { "internalType": "address", "name": "token", "type": "address" },
            { "internalType": "uint256", "name": "amount", "type": "uint256" },
            { "internalType": "address", "name": "ephemeralAddress", "type": "address" },
            { "internalType": "bool", "name": "claimed", "type": "bool" }
        ],
        "stateMutability": "view",
        "type": "function"
    }
] as const;

// Replace with actual deployed address
export const POCKET_ADRESS = "0x0000000000000000000000000000000000000000"; 
