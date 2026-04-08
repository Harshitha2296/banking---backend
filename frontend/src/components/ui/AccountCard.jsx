import React from "react";

const AccountCard = ({ account }) => {
  return (
    <div className="bg-white shadow-md rounded-xl p-5 border">
      <h3 className="text-lg font-semibold mb-2">
        {account.account_type.toUpperCase()}
      </h3>

      <p className="text-gray-600 text-sm">
        Account No: {account.account_number}
      </p>

      <p className="mt-2 text-xl font-bold text-green-600">
        ₹ {account.balance.toLocaleString()}
      </p>

      <p
        className={`mt-2 text-sm ${
          account.status === "active"
            ? "text-green-500"
            : "text-red-500"
        }`}
      >
        Status: {account.status}
      </p>
    </div>
  );
};

export default AccountCard;