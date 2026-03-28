import { useState } from "react"; // useEffect and related Redux imports removed
import { Button, Input } from "@components";
import { pictArt } from "@assets";
import { useNavigate, Link } from "react-router-dom";
import { updatePassword } from "@services"; 
// Redux imports removed

const SignUpPage = () => {
    const navigate = useNavigate();

    // Local state for form input
    const [email, setEmail] = useState('');
    const [tempPassword, setTempPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [formError, setFormError] = useState(null); // Use local state for form errors
    const [isLoading, setIsLoading] = useState(false); // Use local state for loading
    const [successMessage, setSuccessMessage] = useState(''); // State for success message

    const handleUpdatePasswordSubmit = async (e) => { // Changed function name and made async
        e.preventDefault();
        setFormError(null); // Clear previous errors
        setSuccessMessage(''); // Clear previous success message
        setIsLoading(true); // Start loading
        navigate('/')

        // Validation
        if (!email.trim() || !tempPassword.trim() || !newPassword.trim()) {
            setFormError("Email, Temporary Password, and New Password are required.");
            setIsLoading(false);
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setFormError("Please enter a valid email address.");
            setIsLoading(false);
            return;
        }

        // You might want to add validation for new password strength here

        const payload = {
            email: email.trim(),
            temp_password: tempPassword.trim(),
            new_password: newPassword.trim(),
        };

        try {
            const response = await updatePassword(payload); // Call the new service
            console.log('Password reset successful:', response);
            setSuccessMessage(response.message || 'Password reset successfully!'); // Display success message from API
            // Optionally clear form fields on success
            setEmail('');
            setTempPassword('');
            setNewPassword('');
            // Optionally navigate to login after a delay or on button click
            // navigate('/'); 

        } catch (err) {
            console.error('Update password failed:', err);
            // apiCall utility might show a toast, but setting local error provides UI feedback
            setFormError(err.response?.data?.message || err.message || 'Failed to reset password. Please try again.');
        } finally {
            setIsLoading(false); // Stop loading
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
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">Reset Your Password 👋</h2> {/* Updated title */}

                    {isLoading && <p className="text-sm text-blue-500 my-2">Resetting password...</p>} {/* Updated loading text */}
                    {formError && <p className="text-sm text-red-500 my-2">{formError}</p>} {/* Use local formError */}
                    {successMessage && <p className="text-sm text-green-600 my-2">{successMessage}</p>} {/* Display success message */}

                    <form className="space-y-4" onSubmit={handleUpdatePasswordSubmit}> {/* Call handleSubmit on form submit */}
                        <Input
                            placeholder="Email"
                            value={email}
                            type="email"
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isLoading}
                        />
                        <Input
                            placeholder="Temporary Password"
                            value={tempPassword}
                            type="password" // Use password type
                            onChange={(e) => setTempPassword(e.target.value)}
                            disabled={isLoading}
                        />
                         <Input
                            placeholder="New Password"
                            value={newPassword}
                            type="password" // Use password type
                            onChange={(e) => setNewPassword(e.target.value)}
                            disabled={isLoading}
                        />
                        <Button type="submit" disabled={isLoading}> {/* Changed type back to "submit" */}
                            {isLoading ? "Resetting..." : "Reset Password"} {/* Updated button text */}
                        </Button>
                    </form>

                    <p className="mt-4 text-sm text-gray-600">
                        Do you already have an account?{" "}
                        <Link to="/" className="text-teal-600 hover:underline">
                            Sign in
                        </Link> {/* Link back to login */}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUpPage; // Export the new component
