import { memo, useState, Suspense, lazy, useEffect } from "react";
import { Input, Button, Spinner } from "@components"; // Import Spinner
import { createClient } from "@services"; // Import the service

const LazyXMarkIcon = lazy(() =>
  import("@heroicons/react/24/outline").then((mod) => ({ default: mod.XMarkIcon }))
);
const IconFallback = () => <div className="w-6 h-6" />;

const initialFormData = {
  client_name: "",
  contact_phone: "",
  contact_email: "",
  about: "",
  address: "",
};

export const AddClientDrawer = memo(({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({}); // Changed from formError to errors object
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormData);
      setErrors({}); // Clear errors when drawer opens
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) { // Clear specific field error on change
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) { // Clear general API error as well if user starts typing
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Required fields validation
    if (!formData.client_name.trim()) newErrors.client_name = "Client Name is required.";
    if (!formData.contact_phone.trim()) newErrors.contact_phone = "Phone Number is required.";
    if (!formData.contact_email.trim()) newErrors.contact_email = "Email is required.";
    if (!formData.address.trim()) newErrors.address = "Address is required.";

    // Format validations
    if (formData.contact_phone.trim() && !/^\d{10}$/.test(formData.contact_phone)) {
      newErrors.contact_phone = "Please enter a valid 10-digit phone number.";
    }
    if (formData.contact_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email)) {
      newErrors.contact_email = "Please enter a valid email address.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({}); // Clear errors before submitting
    setIsSubmitting(true);

    try {
      console.log("AddClientDrawer: Attempting to call createClient service...");
      const newClient = await createClient(formData);
      console.log("AddClientDrawer: createClient successful, response:", newClient);
      setFormData(initialFormData); // Reset form
      if (onSuccess) {
        onSuccess(newClient); // Pass the newly created client to the parent
      } else {
        onClose(); // Fallback if no onSuccess prop
      }
    } catch (error) {
      console.error("AddClientDrawer: Error during createClient call or in subsequent logic:", error);
      // apiCall utility already shows a toast for errors.
      // Set formError for displaying a message within the form if desired.
      const errorMessage = error.response?.data?.message || error.message || "Failed to create client. Please try again.";
      setErrors({ api: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-40 transition-opacity z-40"
        onClick={onClose}
      />

      <div
        className={`fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center px-5 py-4 border-b">
          <h2 className="text-xl font-semibold text-teal-600">Add Client</h2>
          <button onClick={onClose}>
            <Suspense fallback={<IconFallback />}>
              <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
            </Suspense>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errors.api && <p className="text-sm text-red-500 mb-3">{errors.api}</p>}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client Name <span className="text-red-500">*</span>
            </label>
            <Input
              name="client_name"
              placeholder="Client Name"
              value={formData.client_name}
              onChange={handleChange}
              hasError={!!errors.client_name}
              disabled={isSubmitting}
            />
            {errors.client_name && <p className="text-xs text-red-500 mt-1">{errors.client_name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <Input
              name="contact_phone"
              placeholder="Phone Number"
              type="tel"
              value={formData.contact_phone}
              onChange={handleChange}
              hasError={!!errors.contact_phone}
              disabled={isSubmitting}
            />
            {errors.contact_phone && <p className="text-xs text-red-500 mt-1">{errors.contact_phone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <Input
              name="contact_email"
              placeholder="Email"
              type="email"
              value={formData.contact_email}
              onChange={handleChange}
              hasError={!!errors.contact_email}
              disabled={isSubmitting}
            />
            {errors.contact_email && <p className="text-xs text-red-500 mt-1">{errors.contact_email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address <span className="text-red-500">*</span>
            </label>
            <Input
              name="address"
              placeholder="Address"
              value={formData.address}
              onChange={handleChange}
              hasError={!!errors.address}
              disabled={isSubmitting}
            />
            {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              About <span className="text-gray-400">(Optional)</span>
            </label>
            <Input
              name="about"
              placeholder="About"
              value={formData.about}
              onChange={handleChange}
              hasError={!!errors.about}
              disabled={isSubmitting}
            />
            {errors.about && <p className="text-xs text-red-500 mt-1">{errors.about}</p>}
          </div>

          {/* Apply fixed height, flex centering, and spinner */}
          <Button
            type="submit"
            className="w-full px-3 h-10 flex items-center justify-center" // Added h-10, flex, items-center, justify-center
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
               Submitting...
              </>
            ) : "Submit"}
          </Button>
        </form>
      </div>
    </>
  );
});
