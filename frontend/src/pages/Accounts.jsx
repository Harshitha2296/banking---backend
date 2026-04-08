import React, { useEffect, useState } from "react";
import axios from "axios";
import "../App.css"; 

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAccounts = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/accounts");
      setAccounts(response.data);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  return (
    <div className="accounts-container">

      <h2 className="accounts-title">My Accounts</h2>

      {loading ? (
        <p className="accounts-message">Loading accounts...</p>
      ) : accounts.length === 0 ? (
        <p className="accounts-message">No accounts found.</p>
      ) : (
        <div className="accounts-grid">
          {accounts.map((acc) => (
            <div key={acc._id} className="account-card">

              <h3 className="account-type">
                {acc.account_type.toUpperCase()}
              </h3>

              <p className="account-number">
                Account No: {acc.account_number}
              </p>

              <p className="account-balance">
                ₹ {acc.balance.toLocaleString()}
              </p>

              <p
                className={
                  acc.status === "active"
                    ? "account-status active"
                    : "account-status inactive"
                }
              >
                Status: {acc.status}
              </p>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Accounts;