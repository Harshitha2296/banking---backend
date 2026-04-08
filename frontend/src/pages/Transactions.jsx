import React, { useEffect, useState } from "react";
import axios from "axios";
import "../App.css"; // ✅ Import CSS

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/transactions");
      setTransactions(res.data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <div className="transactions-container">
      <h2 className="transactions-title">Transactions</h2>

      {loading ? (
        <p className="transactions-loading">Loading...</p>
      ) : transactions.length === 0 ? (
        <p className="transactions-empty">No transactions found</p>
      ) : (
        <div className="transactions-card">
          <table className="transactions-table">
            <thead className="transactions-thead">
              <tr>
                <th>Type</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id} className="transactions-row">
                  
                  <td>
                    <span className={`tx-badge ${
                      tx.transaction_type === 'credit' 
                        ? 'tx-credit' 
                        : 'tx-debit'
                    }`}>
                      {tx.transaction_type === 'credit' ? '↑' : '↓'} {tx.transaction_type}
                    </span>
                  </td>

                  <td className="tx-amount">
                    ₹ {tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>

                  <td className="tx-date">
                    {new Date(tx.created_at).toLocaleString('en-IN')}
                  </td>

                  <td>
                    <span className={`tx-status ${
                      tx.status === 'completed' 
                        ? 'status-completed'
                        : tx.status === 'pending'
                        ? 'status-pending'
                        : 'status-failed'
                    }`}>
                      {tx.status}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Transactions;