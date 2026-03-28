import { memo, useState, useEffect, Suspense, lazy } from "react";
import { Input, Button, Spinner } from "@components"; // Added Spinner
import Select from 'react-select'; // Added react-select
import { userOnboard } from "@services/associatesservice"; // Service for onboarding
import { useAuth } from "@hooks"; // Hook to get authenticated user
import Swal from 'sweetalert2'; // For success/error messages

// Lazy load the XMarkIcon
const LazyXMarkIcon = lazy(() => 
    import('@heroicons/react/24/outline').then(mod => ({ default: mod.XMarkIcon }))
);
const IconFallback = ({ className = "w-6 h-6" }) => <div className={className} />;

const initialFormData = {
    user_name: '',
    phone_number: '',
    email: '',
    designation: '',
    role:'', // For react-select, null is better for unselected state
};

const roleOptions = [
  { value: "Product Manager", label: "Product Manager" },
  { value: "Team Lead", label: "Team Lead" },
  { value: "Developer", label: "Developer" },
//   { value: "MD", label: "MD (Managing Director)"},
//   { value: "employee", label: "Employee" }, // Added from original component
//   { value: "manager", label: "Manager" },   // Added from original component
];

const AddAssociateDrawerComponent = ({ isOpen, onClose, onSuccess }) => { // Added onSuccess prop
    const [formData, setFormData] = useState(initialFormData);
    const [errors, setErrors] = useState({}); // Changed from formError string to an errors object
    const [isSubmitting, setIsSubmitting] = useState(false); // Replaced Redux isLoading
    const { user: authUser } = useAuth(); // Get authenticated user details

    useEffect(() => {
        if (isOpen) { // When the drawer is told to open
            setFormData(initialFormData);
            setErrors({}); // Clear errors when drawer opens
        } else {
            // If you need to do something when it's explicitly told to close by prop change
        }
    }, [isOpen]);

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

    const handleRoleChange = (selectedOption) => {
        setFormData((prev) => ({ ...prev, role: selectedOption }));
        if (errors.role) { // Clear role error on change
            setErrors(prevErrors => ({ ...prevErrors, role: null }));
        }
        if (errors.api) { // Clear general API error
            setErrors(prevErrors => ({ ...prevErrors, api: null}));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {};

        // Required fields validation
        if (!formData.user_name.trim()) newErrors.user_name = "Full Name is required.";
        if (!formData.email.trim()) newErrors.email = "Email is required.";
        if (!formData.role) newErrors.role = "Role is required."; // Checks if role object exists

        // Email format validation (only if email is provided, which it must be)
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email address.";
        }

        // Phone number validation (optional field, but if provided, validate format)
        if (formData.phone_number.trim() && !/^\d{10}$/.test(formData.phone_number)) {
            newErrors.phone_number = "Please enter a valid 10-digit mobile number.";
        }

        if (!authUser || !authUser.user_id) {
            newErrors.api = 'Error: Creator ID not found. Please ensure you are logged in.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({}); // Clear errors before submitting
        setIsSubmitting(true);

        const payload = {
            user_name: formData.user_name,
            phone_number: formData.phone_number,
            email: formData.email,
            designation: formData.designation,
            role: formData.role.value,
            created_by: authUser.user_id,
        };

        try {
            const newAssociate = await userOnboard(payload, authUser.user_id);
            Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Associate onboarded successfully.',
                timer: 2000,
                showConfirmButton: true,
                  customClass: {
                    popup: 'teal-theme', // Apply your custom theme
                },
            });
            setFormData(initialFormData); 
            onSuccess?.(newAssociate); 
            onClose(); 
        } catch (error) {
            console.error("Error onboarding associate:", error);
            const errorMessage = error.response?.data?.message || error.message || "Failed to onboard associate.";
            setErrors({ api: errorMessage }); // Set API error
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: errorMessage,
                  customClass: {
                    popup: 'teal-theme', // Apply your custom theme
                },
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <div
                className={`fixed inset-0 bg-black transition-opacity duration-300 ease-in-out z-[55] ${isOpen ? "opacity-40" : "opacity-0 pointer-events-none"
                    }`}
                onClick={onClose}
            />

            <div
                className={`
                    fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-[60] shadow-xl
                    transform transition-transform duration-300 ease-in-out 
                    ${isOpen ? "translate-x-0" : "translate-x-full"}
                `}
            >
                {/* Drawer content starts here only if isOpen is true */}
                <div className="flex justify-between items-center px-5 py-4 border-b">
                    <h2 className="text-xl font-semibold text-teal-600">Add Associate</h2>
                    <button onClick={onClose}>
                        <Suspense fallback={<IconFallback />}>
                            <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
                        </Suspense>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    {/* Display general API error if present */}
                    {errors.api && <p className="text-sm text-red-500 mb-2">{errors.api}</p>}
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Full Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            name="user_name"
                            placeholder="Enter name"
                            value={formData.user_name}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            hasError={!!errors.user_name}
                        />
                        {errors.user_name && <p className="text-xs text-red-500 mt-1">{errors.user_name}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                        <Input
                            name="phone_number"
                            type="tel"
                            placeholder="Enter mobile number"
                            value={formData.phone_number}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            hasError={!!errors.phone_number}
                        />
                        {errors.phone_number && <p className="text-xs text-red-500 mt-1">{errors.phone_number}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <Input
                            name="email"
                            type="email"
                            placeholder="Enter email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            hasError={!!errors.email}
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                        <Input
                            name="designation"
                            placeholder="Enter designation"
                            value={formData.designation}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            hasError={!!errors.designation} // Though not validated, good for consistency if you add it
                        />
                        {errors.designation && <p className="text-xs text-red-500 mt-1">{errors.designation}</p>}
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                            Role <span className="text-red-500">*</span>
                        </label>
                        <Select
                            name="role"
                            options={roleOptions}
                            value={formData.role}
                            onChange={handleRoleChange}
                            placeholder="Select Role"
                            className={`basic-single ${errors.role ? 'select-error' : ''}`}
                            classNamePrefix="select"
                            isDisabled={isSubmitting}
                            styles={{
                                control: (baseStyles, state) => ({
                                    ...baseStyles,
                                    borderColor: errors.role ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)',
                                    boxShadow: errors.role && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : baseStyles.boxShadow,
                                    '&:hover': {
                                      borderColor: errors.role ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)',
                                    },
                                  }),
                            }}
                        />
                        {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role}</p>}
                    </div>
                    <Button
                        type="submit" 
                        className="w-full h-10 flex items-center justify-center" 
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? <> Submitting...</> : 'Onboard Associate'}
                    </Button>
                </form>
            </div>      
        </>
    );
};

export const AddAssociateDrawer = memo(AddAssociateDrawerComponent);
