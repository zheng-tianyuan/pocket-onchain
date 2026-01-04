# Pocket Onchain - 去中心化口令红包

Pocket Onchain 是一个完全去中心化的区块链红包项目。它模拟了支付宝口令红包的体验，但所有逻辑均在链上运行，无需中心化服务器。

## 核心原理

1. **红包创建 (Sender)**:
   - 发送者输入红包金额和一串“口令”。
   - 前端通过口令（Password）派生出一对临时私钥和公钥。
   - 发送者将代币发送到智能合约，并存储该**公钥**。
2. **红包领取 (Receiver)**:
   - 接收者获得口令。
   - 前端利用口令派生出相同的临时私钥。
   - 接收者使用该私钥对自己的钱包地址进行签名。
   - 合约接收签名，验证签名是否由对应的公钥产生。
   - 验证通过后，合约将代币转账给接收者。

## 技术栈

- **智能合约**: Solidity (部署于 EVM 兼容链，如 Polygon, Arbitrum, Base 等)。
- **前端**: Next.js (React) + Vite。
- **UI/UX**: Tailwind CSS (如果需要) 或 Vanilla CSS，配合 Framer Motion 实现丝滑动画。
- **Web3 SDK**: Viem / Wagmi / Ethers.js。
- **私钥派生**: 基于 PBKDF2 或 SHA256 从口令派生熵。

## 项目结构

- `/contracts`: 智能合约源代码及部署脚本。
- `/frontend`: 基于 Next.js 的现代化前端。

## 安全性考虑

- **防止双花**: 合约确保每个红包 ID 只能被领取一次。
- **隐私**: 口令本身不直接上链，只上链口令对应的公钥。
- **抢跑攻击 (Front-running)**: 领取时通过签名授权，即使领取请求被拦截，攻击者也无法通过修改接收地址来盗取。

## 快速开始

### 运行前端
1. 进入 `frontend` 目录: `cd frontend`
2. 安装依赖: `npm install`
3. 启动开发服务器: `npm run dev`

### 部署合约
1. 使用 Remix 或 Hardhat 部署 `contracts/PocketOnchain.sol`。
2. 确保安装了 `@openzeppelin/contracts`。
3. 将部署后的合约地址更新至 `frontend/src/constants.ts`。

## 合约安全性
合约使用了 `ECDSA` 签名验证和 `ReentrancyGuard`。每个红包都有唯一的 `pocketId`，领取时需要提交由口令派生的私钥对 `(receiverAddress, pocketId)` 的签名，以此确保：
1. 只有知道口令的人能领取。
2. 只有预定的接收者（签名中包含其地址）能成功发送交易，防止抢跑（Front-running）攻击。
