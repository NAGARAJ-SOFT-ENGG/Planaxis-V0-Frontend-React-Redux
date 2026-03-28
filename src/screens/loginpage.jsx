import { useState,} from "react";
import { Button, Input } from "@components";
import { pictArt } from "@assets";
import { useNavigate, Link } from "react-router-dom"; // Link is not used
import {useAuth } from '@hooks'
import { toast } from 'react-toastify';

 function LoginPage  () {
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const { login, isLoading, error, clearError } = useAuth(); // Assuming useAuth might provide clearError


    const handleSignInSubmit = async (e) => {
        e.preventDefault(); // Prevent default form submission
        if (clearError) clearError(); // Clear previous auth errors if function exists in useAuth

        if (!email || !password) {
            // For simple client-side validation, an alert or a local state can be used.
            // The context's `error` is primarily for API/auth errors.
            toast.info('Please enter both email and password.');
            return;
        }

        try {
            await login({ email, password });
            navigate('/dashboard'); // Example navigation
        } catch (err) {
            console.error('Login page: Sign-in attempt failed', err); // Log for debugging if needed
        }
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
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">Plan Axis 👋</h2>

                    {/* { <p className="text-sm text-blue-500 my-2">Creating account...</p>} */}
                    {error && <p className="text-sm text-red-500 my-2">Please Enter Valid credentials!</p>}

                    <form className="space-y-4" onSubmit={handleSignInSubmit}> {/* Call handleSubmit on form submit */}
                       
                        <Input
                            placeholder="Email"
                            value={email}
                            type="email" // Changed type to email
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isLoading} // Disable input while loading
                        />

                         <Input
                            placeholder="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isLoading} // Disable input while loading
                        />
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </Button>
                    </form>

                    <p className="mt-4 text-sm text-gray-600">
                        Do you don't have an account?{" "}
                        <Link to="/signup" className="text-teal-600 hover:underline">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;