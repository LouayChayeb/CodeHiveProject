'use client';
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState('Verifying payment...');

  useEffect(() => {
    if (!sessionId) {
      setStatus('Missing session ID');
      return;
    }

    const verify = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYMENT_SUCCESS_API}?session_id=${sessionId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });
        
        if (!res.ok) throw new Error('Verification failed');
        setStatus('Payment successful!');
      } catch (err) {
        setStatus('Payment verification failed');
        console.error(err);
      }
    };

    verify();
  }, [sessionId]);

  // Determine the status styling
  const isSuccess = status === 'Payment successful!';
  const isError = status === 'Payment verification failed' || status === 'Missing session ID';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg max-w-md w-full text-center transition-all duration-300">
        {/* Icon based on status */}
        <div className="mb-6">
          {isSuccess ? (
            <FaCheckCircle className="text-green-500 mx-auto" size={48} />
          ) : isError ? (
            <FaExclamationCircle className="text-red-500 mx-auto" size={48} />
          ) : (
            <div className="w-12 h-12 mx-auto border-4 border-t-blue-500 border-gray-200 dark:border-gray-600 rounded-full animate-spin" />
          )}
        </div>

        {/* Status Message */}
        <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          {status}
        </h1>

        {/* Additional Info and Link */}
        {isSuccess && (
          <>
            <p className="mb-6 text-gray-600 dark:text-gray-300">
              Thank you for your payment!
            </p>
            <Link
              href="/allchat"
              className="inline-block px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200"
            >
              Return to Chat
            </Link>
          </>
        )}
        {isError && (
          <p className="text-gray-600 dark:text-gray-300">
            Please try again or contact support.
          </p>
        )}
      </div>
    </div>
  );
}