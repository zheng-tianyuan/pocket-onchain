import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, Gift, Send, CheckCircle, ChevronLeft } from 'lucide-react';
import { useAccount, useConnect, useDisconnect, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { parseEther, keccak256, encodePacked } from 'viem';
import { deriveAccountFromPassword } from './utils/crypto';
import { POCKET_ABI, POCKET_ADRESS } from './constants';

function App() {
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const [view, setView] = useState<'home' | 'create' | 'claim'>('home');
  const [password, setPassword] = useState('');
  const [amount, setAmount] = useState('');
  const [pocketId, setPocketId] = useState('');
  const [isOpening, setIsOpening] = useState(false);

  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const t = {
    zh: {
      title: '链上口令红包',
      send: '发送红包',
      claim: '领取红包',
      connect: '连接钱包',
      back: '返回',
      create_title: '创建红包',
      amount_label: '红包金额 (PLASMA)',
      pwd_label: '领取口令 (请牢记)',
      id_label: '红包 ID',
      create_btn: '立即创建',
      claim_btn: '开红包',
      success_title: '领取成功!',
      success_desc: '代币已发送到您的钱包。',
      home_btn: '返回首页',
      creating: '创建中...',
      claiming: '领取中...',
      seal: '領',
    },
    en: {
      title: 'On-chain Pocket',
      send: 'Send',
      claim: 'Receive',
      connect: 'Connect Wallet',
      back: 'Back',
      create_title: 'Create Pocket',
      amount_label: 'Amount (PLASMA)',
      pwd_label: 'Password (Keep it safe)',
      id_label: 'Pocket ID',
      create_btn: 'Create Now',
      claim_btn: 'Open Pocket',
      success_title: 'Success!',
      success_desc: 'Tokens sent to your wallet.',
      home_btn: 'Back to Home',
      creating: 'Creating...',
      claiming: 'Claiming...',
      seal: 'EN',
    }
  }[lang];

  const handleAction = (targetView: 'create' | 'claim') => {
    if (!isConnected) {
      connect({ connector: injected() });
    } else {
      setView(targetView);
    }
  };

  const handleCreate = async () => {
    if (!password || !amount) return;
    const { address: ephemeralAddress } = deriveAccountFromPassword(password);

    writeContract({
      address: POCKET_ADRESS,
      abi: POCKET_ABI,
      functionName: 'createPocket',
      args: ['0x0000000000000000000000000000000000000000', parseEther(amount), ephemeralAddress],
      value: parseEther(amount),
    });
  };

  const handleClaim = async () => {
    if (!password || !pocketId || !address) return;
    setIsOpening(true);

    try {
      const { account } = deriveAccountFromPassword(password);

      // The message to sign: keccak256(abi.encodePacked(msg.sender, _pocketId))
      const messageHash = keccak256(
        encodePacked(['address', 'uint256'], [address as `0x${string}`, BigInt(pocketId)])
      );

      const signature = await account.signMessage({
        message: { raw: messageHash }
      });

      writeContract({
        address: POCKET_ADRESS,
        abi: POCKET_ABI,
        functionName: 'claimPocket',
        args: [BigInt(pocketId), signature],
      });
    } catch (error) {
      console.error(error);
      setIsOpening(false);
    }
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="logo">
          <Gift size={28} />
          <span>Pocket Onchain</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-outline" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
          {isConnected ? (
            <button className="btn btn-outline" onClick={() => disconnect()}>
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => connect({ connector: injected() })}>
              <Wallet size={18} /> {t.connect}
            </button>
          )}
        </div>
      </nav>

      <main className="hero">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h1>{t.title}</h1>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
                <button className="btn btn-primary" onClick={() => handleAction('create')}>
                  <Send size={18} /> {t.send}
                </button>
                <button className="btn btn-outline" onClick={() => handleAction('claim')}>
                  <Gift size={18} /> {t.claim}
                </button>
              </div>
            </motion.div>
          )}

          {view === 'create' && (
            <motion.div
              key="create"
              className="card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <button className="btn btn-outline" style={{ marginBottom: '1rem', padding: '0.5rem' }} onClick={() => setView('home')}>
                <ChevronLeft size={16} /> {t.back}
              </button>
              <h2>{t.create_title}</h2>
              <div className="form-group">
                <label>{t.amount_label}</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{t.pwd_label}</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={handleCreate}
                disabled={isPending || isConfirming}
              >
                {isPending || isConfirming ? t.creating : t.create_btn}
              </button>
              {isSuccess && <p style={{ color: 'var(--gold-primary)', marginTop: '1rem' }}>{lang === 'zh' ? '创建成功！' : 'Created Successfully!'}</p>}
            </motion.div>
          )}

          {view === 'claim' && (
            <motion.div
              key="claim"
              className="card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <button className="btn btn-outline" style={{ marginBottom: '1rem', padding: '0.5rem' }} onClick={() => setView('home')}>
                <ChevronLeft size={16} /> {t.back}
              </button>

              {!isSuccess ? (
                <>
                  <h2>{t.claim}</h2>
                  <div className="envelope-wrapper">
                    <motion.div
                      className="envelope"
                      animate={isOpening ? { scale: 1.1, rotateY: 180 } : {}}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="envelope-top"></div>
                      <div className="seal">{t.seal}</div>
                    </motion.div>
                  </div>
                  <div className="form-group">
                    <label>{t.id_label}</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="ID"
                      value={pocketId}
                      onChange={(e) => setPocketId(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t.pwd_label}</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={handleClaim}
                    disabled={isPending || isConfirming}
                  >
                    {isPending || isConfirming ? t.claiming : t.claim_btn}
                  </button>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ textAlign: 'center' }}
                >
                  <CheckCircle size={64} color="var(--gold-primary)" style={{ margin: '0 auto 1rem' }} />
                  <h2>{t.success_title}</h2>
                  <p>{t.success_desc}</p>
                  <button className="btn btn-outline" style={{ marginTop: '2rem' }} onClick={() => { setView('home'); setPocketId(''); setPassword(''); }}>
                    {t.home_btn}
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="footer">
        <p>© 2025 Pocket Onchain. Decentralized Red Packets.</p>
      </footer>
    </div>
  );
}

export default App;
