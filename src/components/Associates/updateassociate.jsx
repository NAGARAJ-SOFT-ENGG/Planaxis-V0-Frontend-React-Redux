import { useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Button, Input } from "@components";
import { updateAssociate as updateAssociateService } from "@services/associatesService"; // Import the service
import swal from 'sweetalert2';

export const UpdateAssociateDrawer = ({ isOpen, onClose, associateToEdit, onSuccess }) => {
    const [formData, setFormData] = useState({
        user_name: '',
        phone_number: '',
        email: '',
        designation: '',
    });
    const [errors, setErrors] = useState({}); // Changed from formError to errors object
    const [isLoading, setIsLoading] = useState(false);


    useEffect(() => {
        if (isOpen && associateToEdit) {
            setFormData({
                user_name: associateToEdit.user_name || '', // Pre-fill
                phone_number: associateToEdit.phone_number || '', // Pre-fill
                email: associateToEdit.email || '', // Pre-fill
                designation: associateToEdit.designation || '', // Pre-fill
            });
            setErrors({}); // Clear any previous errors
        }
        if (!isOpen) {
        }
    }, [isOpen, associateToEdit]);

    useEffect(() => {
        const handleEsc = (e) => e.key === "Escape" && onClose();
        if (isOpen) {
            window.addEventListener("keydown", handleEsc);
        }
        return () => window.removeEventListener("keydown", handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) { // Clear specific field error on change
            setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
        }
        if (errors.api) { // Clear general API error as well if user starts typing
            setErrors(prevErrors => ({ ...prevErrors, api: null}));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {};

        // Required fields validation
        if (!formData.user_name.trim()) newErrors.user_name = "Full Name is required.";
        // Phone number is required for update in this version
        if (!formData.phone_number.trim()) newErrors.phone_number = "Phone Number is required.";
        
        // Phone number format validation (if provided)
        if (formData.phone_number.trim() && !/^\d{10}$/.test(formData.phone_number)) {
            newErrors.phone_number = "Please enter a valid 10-digit mobile number.";
        }

        // Email format validation (if provided and not empty)
        if (formData.email && formData.email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email address.";
        }

        if (!associateToEdit || !associateToEdit.user_id) {
            newErrors.api = 'Error: Associate to edit is not properly selected.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setIsLoading(false); // Ensure loading is stopped if validation fails early
            return;
        }

        setErrors({}); // Clear errors before submitting
        setIsLoading(true);

        const updatePayload = {
            user_id: associateToEdit.user_id, // The ID of the user being edited
            user_name: formData.user_name,
            phone_number: formData.phone_number,
            email: formData.email.trim() === '' ? null : formData.email, // Send null if email is empty
            designation: formData.designation,
        };

        try {
            const updatedAssociate = await updateAssociateService(updatePayload);

            swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Associate updated successfully.',
                timer: 2000,
                showConfirmButton: true, // Good to have a confirm button
                  customClass: {
                    popup: 'teal-theme', // Apply your custom theme
                },
            });
            setFormData({ user_name: '', phone_number: '', email: '', designation: '' }); // Reset form
            onSuccess?.(updatedAssociate.data || updatedAssociate); // Notify parent, pass updated data
            onClose(); // Close the drawer
        } catch (error) {
            console.error("Error updating associate:", error);
            const errorMessage = error.response?.data?.message || error.message || "Failed to update associate.";
            setErrors({ api: errorMessage });
            // Optionally, show a Swal error popup here too for consistency
            swal.fire({
                icon: 'error',
                title: 'Error!',
                text: errorMessage,
                customClass: { popup: 'teal-theme' },
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div
                className={`fixed inset-0 bg-black transition-opacity duration-300 ease-in-out z-40 ${isOpen ? "opacity-40" : "opacity-0 pointer-events-none"}`}
                onClick={onClose}
            />
            <div
                className={`fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}
                onClick={(e) => e.stopPropagation()} // Stop click from bubbling to overlay
            >
                <div className="flex justify-between items-center px-5 py-4 border-b">
                    <h2 className="text-xl font-semibold text-teal-600">Update Associate</h2>
                    <button onClick={onClose}>
                        <XMarkIcon className="h-6 w-6 text-gray-600" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    {errors.api && <p className="text-sm text-red-500 mb-2">{errors.api}</p>}
                    {/* isLoading message is usually handled by the button text */}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Full Name <span className="text-red-500">*</span>
                        </label>
                        <Input name="user_name" placeholder="Full Name" value={formData.user_name || ''} onChange={handleChange} hasError={!!errors.user_name} disabled={isLoading} />
                        {errors.user_name && <p className="text-xs text-red-500 mt-1">{errors.user_name}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Phone Number <span className="text-red-500">*</span>
                        </label>
                        <Input name="phone_number" type="tel" placeholder="Phone Number" value={formData.phone_number || ''} onChange={handleChange} hasError={!!errors.phone_number} disabled={isLoading} />
                        {errors.phone_number && <p className="text-xs text-red-500 mt-1">{errors.phone_number}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email Address <span className="text-gray-400">(Optional)</span>
                        </label>
                        <Input name="email" type="email" placeholder="Email Address" value={formData.email || ''} onChange={handleChange} hasError={!!errors.email} disabled={isLoading} />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Designation <span className="text-gray-400">(Optional)</span>
                        </label>
                        <Input name="designation" placeholder="Designation" value={formData.designation || ''} onChange={handleChange} hasError={!!errors.designation} disabled={isLoading} />
                        {errors.designation && <p className="text-xs text-red-500 mt-1">{errors.designation}</p>}
                    </div>

                    <Button
                        type="submit" // Should be submit for form
                        className="w-full"
                        disabled={isLoading}>
                        {isLoading ? 'Updating...' : 'Update Associate'}
                    </Button>
                </form>
            </div>
        </>
    );
};