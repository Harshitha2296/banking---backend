import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import '../App.css'; // ✅ Import CSS

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    loan_type: 'personal',
    amount_requested: '',
    tenure_months: 12,
    purpose: '',
    monthly_income: '',
    employment_type: 'salaried'
  });

  const fetchLoans = () =>
    api.get('/api/loans/my-loans').then(r => setLoans(r.data));

  useEffect(() => {
    fetchLoans();
  }, []);

  const calcEMI = () => {
    const P = parseFloat(form.amount_requested) || 0;
    const r = 10.5 / 100 / 12;
    const n = parseInt(form.tenure_months) || 1;
    return P > 0
      ? (P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1)).toFixed(2)
      : '0.00';
  };

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/loans/apply', {
        ...form,
        amount_requested: parseFloat(form.amount_requested),
        tenure_months: parseInt(form.tenure_months),
        monthly_income: parseFloat(form.monthly_income)
      });
      toast.success('Loan application submitted!');
      setShowForm(false);
      fetchLoans();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Application failed');
    }
  };

  return (
    <div className="loans-container">

      <div className="loans-header">
        <h1 className="loans-title">Loans</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="apply-btn"
        >
          + Apply for Loan
        </button>
      </div>

      {showForm && (
        <div className="loan-form-card">
          <h2 className="form-title">New Loan Application</h2>

          <form onSubmit={handleApply} className="loan-form">
            {[
              { name: 'loan_type', label: 'Loan Type', type: 'select',
                options: ['personal','home','car','education','business'] },
              { name: 'employment_type', label: 'Employment', type: 'select',
                options: ['salaried','self_employed','business','retired'] },
              { name: 'amount_requested', label: 'Loan Amount (₹)', type: 'number' },
              { name: 'monthly_income', label: 'Monthly Income (₹)', type: 'number' },
              { name: 'tenure_months', label: 'Tenure (months)', type: 'number' },
              { name: 'purpose', label: 'Purpose', type: 'text' },
            ].map(field => (
              <div
                key={field.name}
                className={field.name === 'purpose' ? 'form-group full' : 'form-group'}
              >
                <label className="form-label">{field.label}</label>

                {field.type === 'select' ? (
                  <select
                    value={form[field.name]}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    className="form-input"
                  >
                    {field.options.map(o => (
                      <option key={o} value={o}>
                        {o.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    required
                    value={form[field.name]}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    className="form-input"
                  />
                )}
              </div>
            ))}

            <div className="emi-box">
              <p className="emi-label">Estimated EMI (@ 10.5% p.a.)</p>
              <p className="emi-value">₹{calcEMI()}/month</p>
            </div>

            <button type="submit" className="submit-btn">
              Submit Application
            </button>
          </form>
        </div>
      )}

      <div className="loan-list">
        {loans.map(loan => (
          <div key={loan._id} className="loan-card">

            <div className="loan-top">
              <div>
                <p className="loan-name">{loan.loan_type} Loan</p>
                <p className="loan-purpose">{loan.purpose}</p>

                <p className="loan-amount">
                  ₹{loan.amount_requested.toLocaleString('en-IN')}
                </p>

                {loan.emi_amount && (
                  <p className="loan-emi">
                    EMI: ₹{loan.emi_amount}/month
                  </p>
                )}
              </div>

              <span className={`loan-status ${loan.status}`}>
                {loan.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            {loan.admin_remarks && (
              <p className="loan-remarks">
                Remarks: {loan.admin_remarks}
              </p>
            )}

          </div>
        ))}

        {loans.length === 0 && (
          <div className="no-loans">No loan applications yet</div>
        )}
      </div>

    </div>
  );
}