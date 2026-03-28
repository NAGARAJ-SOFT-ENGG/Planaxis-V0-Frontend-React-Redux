import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from "@components";
import { setSignInPhoneNumber } from '@redux/slices/authSlice';
import { pictArt } from '@assets';

const SignInPhonePage = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleProceed = (e) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      setError('Mobile number is required.');
      return;
    }
    if (!/^\d{10}$/.test(phoneNumber)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    dispatch(setSignInPhoneNumber(phoneNumber));
    navigate('/signin-mpin');
  };

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Left side image */}
      <div className="w-full md:w-1/2 h-1/2 md:h-full">
        <img
          src={pictArt}
          alt="Visual"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right side form */}
      <div className="w-full md:w-1/2 h-1/2 md:h-full flex items-center justify-center bg-white px-4 py-10 md:px-8">
        <div className="w-full max-w-sm text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Get started with</h2>
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800">
            Plan Axis <span className="inline-block">👋</span>
          </h2>

          <form onSubmit={handleProceed} className="space-y-4">
            <Input
              type="tel"
              placeholder="Mobile number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              name="phoneNumber"
            />
            {error && (
              <p className="text-red-500 text-sm text-left">{error}</p>
            )}
            <Button
              onClick={handleProceed}
              type="submit"
              className="w-full"
            >
              Proceed
            </Button>
          </form>

          <p className="mt-4 text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <a href="/signup" className="text-teal-600 hover:underline">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignInPhonePage;
