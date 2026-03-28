import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { pictArt } from '@assets';
import { useNavigate } from 'react-router-dom';
import { Button, Spinner, MpinBox } from "@components";
import { loginUser, resetAuth, clearSignInPhoneNumber } from '@redux/slices/authSlice';
import {
  selectSignInPhoneNumber,
  selectIsAuthLoading,
  selectIsAuthError,
  selectAuthMessage
} from '@redux';

const SignInMpinPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const signInPhoneNumber = useSelector(selectSignInPhoneNumber);
  const isLoading = useSelector(selectIsAuthLoading);
  const isError = useSelector(selectIsAuthError);
  const message = useSelector(selectAuthMessage);

  const [mpinDigits, setMpinDigits] = useState(['', '', '', '']);

  useEffect(() => {
    if (!signInPhoneNumber) navigate('/');
  }, [signInPhoneNumber, navigate]);

  const handleDigitChange = (value, index) => {
    const digit = value.replace(/\D/g, '').slice(0, 1);
    const updated = [...mpinDigits];
    updated[index] = digit;
    setMpinDigits(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(resetAuth());

    const fullMpin = mpinDigits.join('');
    if (fullMpin.length !== 4) {
      dispatch({
        type: 'auth/loginUser/rejected',
        payload: { message: 'Please enter the full 4-digit MPIN.' }
      });
      return;
    }

    if (!signInPhoneNumber) {
      dispatch({
        type: 'auth/loginUser/rejected',
        payload: { message: 'Phone number is missing. Please go back.' }
      });
      return;
    }

    try {
      await dispatch(loginUser({ phone_number: signInPhoneNumber, mPin: fullMpin })).unwrap();
      navigate('/dashboard');
    } catch (err) {
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen">
      <div className="w-full md:w-1/2 h-1/2 md:h-full hidden md:block">
        <img
          src={pictArt}
          alt="Visual"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="w-full md:w-1/2 h-1/2 md:h-full flex items-center justify-center bg-white px-4 py-10 md:px-8">
        <div className="w-full max-w-sm text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Enter MPIN</h2>
          <p className="text-sm text-gray-600 mb-4">
            For mobile number: <span className="font-semibold">{signInPhoneNumber || '...'}</span>
          </p>



          <form onSubmit={handleSubmit} className="space-y-4">
            <MpinBox value={mpinDigits} onChange={handleDigitChange} />

            {isError && message && ( // Check isError and if a message exists
              <p className="text-sm text-red-500 mb-2">
                {message} {/* Display the message from Redux state */}
              </p>
            )}

            <Button
              onClick={handleSubmit}
              type="submit"
              className="w-full mt-4"
              disabled={isLoading || !signInPhoneNumber || mpinDigits.join('').length !== 4}
            >
              SignIn
            </Button>
          </form>

          <p className="mt-4 text-sm text-gray-600">
            Entered wrong number?{" "}
            <button
              onClick={() => {
                dispatch(clearSignInPhoneNumber());
                navigate('/');
              }}
              className="text-blue-600 hover:underline"
            >
              Go Back
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignInMpinPage;
