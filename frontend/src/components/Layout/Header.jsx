import React from "react";
import { Link, useNavigate } from "react-router-dom";

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate("/login");
  };

  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto flex justify-between items-center px-6 py-4">
        
        {/* Logo / App Name */}
        <h1
          className="text-2xl font-bold cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          FinBank
        </h1>

        {/* Navigation Links */}
        <nav className="space-x-6 hidden md:flex">
          <Link to="/dashboard" className="hover:text-gray-200">
            Dashboard
          </Link>
          <Link to="/accounts" className="hover:text-gray-200">
            Accounts
          </Link>
          <Link to="/transactions" className="hover:text-gray-200">
            Transactions
          </Link>
          <Link to="/loans" className="hover:text-gray-200">
            Loans
          </Link>
        </nav>

        {/* User Section */}
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <span className="hidden sm:block">
                Hello, {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-200"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;