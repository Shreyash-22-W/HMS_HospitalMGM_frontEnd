import React from "react";
import { useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6 text-center">

      {/* Illustration/Icon */}
      <svg
        className="w-16 h-16 text-gray-400 mb-4"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M0 6h24" fill="none" />
        <path d="M3 3a1 1 0 0 1 1 1v3" />
        <path d="M7 3a1 1 0 0 1 1 1v3" />
      </svg>

      {/* Error message */}
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
        404 - Page Not Found
      </h1>

      {/* Secondary text */}
      <p className="mt-2 text-gray-600">
        Oops! The page you're looking for doesn't exist.
      </p>

      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="mt-6 inline-block bg-blue-600 text-white text-sm font-medium py-3 px-6 rounded-md shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        ← Back to Homepage
      </button>
    </div>
  );
};

export default NotFoundPage;