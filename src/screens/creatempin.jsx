import React, { useState, useEffect } from "react";
import { Button, MpinBox } from "@components";
import { pictArt } from '@assets';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createMpin, resetAuth } from "@redux/slices/authSlice";
import {
    selectUserId,
    selectIsAuthLoading,
    selectIsAuthError,
    selectIsAuthSuccess,
    selectAuthMessage
} from '@redux';

const CreateMPinPage = () => {
    const dispatch = useDispatch();
    const [mpin, setMpin] = useState(["", "", "", ""]);
    const [localError, setLocalError] = useState(null);
    const navigate = useNavigate();

     const userId = useSelector(selectUserId);
    const isLoading = useSelector(selectIsAuthLoading);
    const isError = useSelector(selectIsAuthError);
    const isSuccess = useSelector(selectIsAuthSuccess);
    const message = useSelector(selectAuthMessage);
    
    useEffect(() => {
        if (isError) {
            setLocalError(`Create MPIN Error: ${message}`);
            dispatch(resetAuth());
        }
        if (isSuccess) {
            // alert("MPIN created successfully!");
            navigate('/');
            dispatch(resetAuth());
        }
        if (!isLoading && !userId && !isSuccess && !isError) {
            setLocalError("User information not found. Please sign up first.");
        }

        return () => {
            dispatch(resetAuth());
        };
    }, [userId, isLoading, isError, isSuccess, message, navigate, dispatch]);

    const handleMpinChange = (val, index) => {
        setLocalError(null);
        const updated = [...mpin];
        updated[index] = val;
        setMpin(updated);
    };

    const handleSubmitMpin = () => {
        setLocalError(null);
        if (!userId) {
            setLocalError("User ID is missing. Please sign up again.");
            return;
        }
        if (mpin.some(digit => digit === "")) {
            setLocalError("Please enter your 4-digit MPIN.");
            return;
        }

        const mpinString = mpin.join('');
        const mpinData = {
            user_id: parseInt(userId, 10),
            mPin: mpinString,
        };

        dispatch(createMpin(mpinData));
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
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">Create Your MPIN</h2>
                    {localError && <p className="text-sm text-red-500 my-2">{localError}</p>}
                    <p className="text-sm text-gray-600 mb-2">Enter a 4-digit MPIN:</p>
                    <MpinBox value={mpin} onChange={handleMpinChange} />
                    <Button onClick={handleSubmitMpin} disabled={isLoading || !userId} className="mt-6">
                        {isLoading ? "Creating MPIN..." : "Create MPIN & Proceed"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CreateMPinPage;
