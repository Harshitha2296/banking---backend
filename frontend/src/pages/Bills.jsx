import React, { useEffect, useState } from "react";
import axios from "axios";
import "../App.css"; // ✅ Import CSS

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBills = async () => {
    try {
      const response = await axios.get("http://localhost:8000/bills");
      setBills(response.data);
    } catch (error) {
      console.error("Error fetching bills:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (billId) => {
    try {
      await axios.post(`http://localhost:8000/bills/pay/${billId}`);
      alert("Bill paid successfully!");
      fetchBills();
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Failed to pay bill");
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  return (
    <div className="bills-container">

      <h2 className="bills-title">My Bills</h2>

      {loading ? (
        <p className="bills-message">Loading bills...</p>
      ) : bills.length === 0 ? (
        <p className="bills-message">No bills found.</p>
      ) : (
        <div className="bills-grid">
          {bills.map((bill) => (
            <div key={bill._id} className="bill-card">

              <h3 className="bill-type">
                {bill.bill_type}
              </h3>

              <p className="bill-provider">
                Provider: {bill.provider}
              </p>

              <p className="bill-amount">
                ₹ {bill.amount.toLocaleString()}
              </p>

              <p className="bill-date">
                Due Date: {new Date(bill.due_date).toLocaleDateString()}
              </p>

              <p
                className={
                  bill.status === "paid"
                    ? "bill-status paid"
                    : "bill-status pending"
                }
              >
                Status: {bill.status}
              </p>

              {bill.status !== "paid" && (
                <button
                  onClick={() => handlePay(bill._id)}
                  className="pay-btn"
                >
                  Pay Now
                </button>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bills;