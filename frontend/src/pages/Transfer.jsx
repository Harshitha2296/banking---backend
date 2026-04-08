import { useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';
import '../App.css'; // ✅ Import CSS

export default function Transfer() {
  const { accounts } = useSelector((state) => state.account);

  const [form, setForm] = useState({
    from_account_id: '',
    to_account_number: '',
    amount: '',
    description: 'Fund Transfer'
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/transfers/', {
        ...form,
        amount: parseFloat(form.amount)
      });
      setResult(res.data);
      toast.success('Transfer successful!');
      setForm({
        ...form,
        to_account_number: '',
        amount: '',
        description: 'Fund Transfer'
      });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transfer-container">
      <h1 className="transfer-title">Fund Transfer</h1>

      <div className="transfer-card">
        <form onSubmit={handleSubmit} className="transfer-form">

          {/* From Account */}
          <div className="transfer-field">
            <label>From Account</label>
            <select
              required
              value={form.from_account_id}
              onChange={(e) =>
                setForm({ ...form, from_account_id: e.target.value })
              }
              className="transfer-input"
            >
              <option value="">Select account</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.account_type} ••••{acc.account_number.slice(-4)} — ₹
                  {acc.balance.toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </div>

          {/* To Account */}
          <div className="transfer-field">
            <label>To Account Number</label>
            <input
              type="text"
              required
              value={form.to_account_number}
              onChange={(e) =>
                setForm({ ...form, to_account_number: e.target.value })
              }
              className="transfer-input"
              placeholder="12-digit account number"
            />
          </div>

          {/* Amount */}
          <div className="transfer-field">
            <label>Amount (₹)</label>
            <input
              type="number"
              required
              min="1"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
              className="transfer-input"
              placeholder="0.00"
            />
          </div>

          {/* Description */}
          <div className="transfer-field">
            <label>Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="transfer-input"
              placeholder="Payment for..."
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="transfer-button"
          >
            {loading ? (
              "Processing..."
            ) : (
              <>
                <ArrowRight size={18} /> Transfer Now
              </>
            )}
          </button>
        </form>

        {/* Result */}
        {result && (
          <div className="transfer-success">
            <p className="success-title">✅ Transfer Successful</p>
            <p className="success-text">
              Reference: {result.transaction?.reference_number}
            </p>
            <p className="success-text">
              New Balance: ₹
              {result.new_balance?.toLocaleString('en-IN', {
                minimumFractionDigits: 2
              })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}