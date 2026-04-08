import React from "react";

const TransactionItem = ({ transaction }) => {
  return (
    <div className="flex justify-between items-center bg-white p-4 rounded shadow mb-3">
      
      <div>
        <p className="font-semibold">{transaction.type}</p>
        <p className="text-sm text-gray-500">
          {new Date(transaction.created_at).toLocaleString()}
        </p>
      </div>

      <div className="text-right">
        <p className="font-bold">
          ₹ {transaction.amount.toLocaleString()}
        </p>
        <p
          className={`text-sm ${
            transaction.status === "success"
              ? "text-green-500"
              : "text-red-500"
          }`}
        >
          {transaction.status}
        </p>
      </div>

    </div>
  );
};

export default TransactionItem;