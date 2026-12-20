// Adresses des contrats du TD sur Sepolia
export const SEPOLIA_CHAIN_ID = 11155111
export const SEPOLIA_CHAIN_ID_HEX = '0xaa36a7'
export const ETHERSCAN_BASE = 'https://sepolia.etherscan.io'

export const CONTRACTS = {
  fakeBAYC: {
    address: '0x262fc337408995376b35f950e98b7fB60CF691f5',
    abi: [
      'function name() view returns (string)',
      'function symbol() view returns (string)',
      'function tokenCounter() view returns (uint256)',
      'function claimAToken()',
      'function tokenURI(uint256 tokenId) view returns (string)',
      'function ownerOf(uint256 tokenId) view returns (address)',
      'function balanceOf(address owner) view returns (uint256)',
      'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
    ],
  },
  fakeNefturians: {
    address: '0x4F4f92733eEEe8405764EaA6D2B7304B59642469',
    abi: [
      'function name() view returns (string)',
      'function tokenPrice() view returns (uint256)',
      'function buyAToken() payable',
      'function tokenCounter() view returns (uint256)',
      'function balanceOf(address owner) view returns (uint256)',
      'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
      'function tokenURI(uint256 tokenId) view returns (string)',
    ],
  },
  fakeMeebits: {
    address: '0x589d269675BE36E4cFc3a4e04c9E5dad2ef2C4d6',
    abi: [
      'function name() view returns (string)',
      'function balanceOf(address owner) view returns (uint256)',
      'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
      'function tokenURI(uint256 tokenId) view returns (string)',
    ],
  },
  fakeMeebitsClaimer: {
    address: '0xA45C08F929dfEf9a2B3E9eB3A5f9728F594f215a',
    abi: [
      'function maxTokenId() view returns (uint256)',
      'function tokensThatWereClaimed(uint256 tokenId) view returns (bool)',
      'function claimAToken(uint256 tokenId, bytes signature)',
    ],
  },
  pointsToken: {
    address: '0x996BA4faE3a3c2d07aC780401B07E103553eAB92',
  },
  evaluator: {
    address: '0xe446502701fA5808DB07D817B00B660fB5EA6bFB',
    abi: [
      'function submitExercise()',
      'function ex1_claimedFakeBAYC()',
      'function ex2_boughtFakeNefturians()',
      'function ex3_claimedFakeMeebits()',
    ],
  },
}
