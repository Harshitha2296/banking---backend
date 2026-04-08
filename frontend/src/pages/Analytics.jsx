import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../api/axiosInstance';
import '../App.css'; // ✅ Import CSS

const COLORS = ['#4B0082', '#C41E3A', '#6A0DAD', '#E8294E', '#9B59B6', '#3498DB'];

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/api/analytics/summary').then(r => setData(r.data));
  }, []);

  if (!data)
    return <div className="analytics-loading">Loading analytics...</div>;

  const pieData = Object.entries(data.category_breakdown || {}).map(
    ([name, value]) => ({
      name: name.replace('_', ' '),
      value: parseFloat(value.toFixed(2)),
    })
  );

  return (
    <div className="analytics-container">

      <h1 className="analytics-title">Spending Analytics</h1>

      {/* Stats Cards */}
      <div className="analytics-stats">
        {[
          { label: 'Total Balance', value: data.total_balance, className: 'purple' },
          { label: 'Spent (30d)', value: data.total_spent_30d, className: 'red' },
          { label: 'Received (30d)', value: data.total_received_30d, className: 'green' },
        ].map(stat => (
          <div key={stat.label} className="analytics-card">
            <p className="analytics-label">{stat.label}</p>
            <p className={`analytics-value ${stat.className}`}>
              ₹{(stat.value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="analytics-charts">

        {/* Pie Chart */}
        <div className="chart-card">
          <h2 className="chart-title">Spending by Category</h2>

          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `₹${v.toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No spending data yet</div>
          )}
        </div>

        {/* Bar Chart */}
        <div className="chart-card">
          <h2 className="chart-title">Category Breakdown</h2>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={pieData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(v) => `₹${v.toLocaleString('en-IN')}`} />
              <Bar dataKey="value" fill="#4B0082" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}