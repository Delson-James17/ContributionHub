import { useEffect, useState, useCallback } from "react";
import { walletApi } from "../../api/walletApi";

import type { WalletHistoryItem } from "../../api/walletApi";
const WalletPage = () => {
  const [balance, setBalance] = useState<number>(0);
  const [history, setHistory] = useState<WalletHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWallet = useCallback(async () => {
    try {
      const balanceRes = await walletApi.getBalance();
      const historyRes = await walletApi.getHistory();

      setBalance(balanceRes.data.balance);
      setHistory(historyRes.data);
    } catch (err) {
      console.error("Failed to load wallet:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  if (loading) return <p className="text-center mt-5">Loading wallet...</p>;

  return (
    <div className="container mt-4" style={{ maxWidth: "800px" }}>
      <h2 className="mb-4">My Wallet</h2>

      {/* Balance Card */}
      <div className="card p-4 shadow-sm mb-4">
        <h5>Current Balance</h5>
        <p className="display-6 fw-bold text-success">
          ₱{balance.toLocaleString()}
        </p>
      </div>

      {/* History Section */}
      <h4 className="mb-3">Transaction History</h4>

      {history.length === 0 && (
        <p className="text-muted text-center">No transactions yet.</p>
      )}

      <ul className="list-group">
        {history.map((item) => (
          <li
            key={item.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <div>
              <h6 className="mb-1">
                {item.type === "deduction" ? "Deducted" : "Deposit"}
              </h6>
              <small className="text-muted">
                {item.description} — {new Date(item.date).toLocaleString()}
              </small>
            </div>

            <span
              className={`fw-bold ${
                item.type === "deduction" ? "text-danger" : "text-success"
              }`}
            >
              {item.type === "deduction" ? "-" : "+"}₱
              {item.amount.toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WalletPage;
