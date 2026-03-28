import { memo, useState, useEffect, Suspense, lazy } from "react";
import { Input, Button, Spinner, ToggleSwitch } from "@components"; // Added Spinner and ToggleSwitch
import { updateClient, getClientDetails, deleteClient } from "@services"; // Import services, added deleteClient
import { FaTimesCircle } from "react-icons/fa"; // Icon for ToggleSwitch
import Swal from 'sweetalert2'; // Import SweetAlert

const LazyXMarkIcon = lazy(() => import("@heroicons/react/24/outline").then(mod => ({ default: mod.XMarkIcon })));
const IconFallback = () => <div className="w-6 h-6" />;

const initialFormData = {
  client_id: null, // Important for identifying the client
  client_name: "",
  contact_phone: "", // Matches API field
  contact_email: "", // Matches API field
  about: "",         // Matches API field
  address: "",       // Matches API field
  active_flag: true, // For the toggle switch
};

export const UpdateClientDrawer = memo(({ isOpen, onClose, client, onSuccess }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({}); // Changed from formError to errors object
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [fetchDetailsError, setFetchDetailsError] = useState("");

  useEffect(() => {
    // Extract client_id from the prop to use as a stable dependency
    const clientIdFromProp = client?.client_id;

    if (isOpen && clientIdFromProp) {
      const loadClientDetails = async () => {
        // console.log(`UpdateClientDrawer: isOpen is true, clientIdFromProp is ${clientIdFromProp}. Fetching details...`);

        // Reset states before fetching
        setFormData(initialFormData); // Start with a clean slate for formData
        setErrors({}); // Clear all errors, including API and field-specific
        setFetchDetailsError(""); // Clear fetch specific error
        setIsLoadingDetails(true);
        try {
          const detailedData = await getClientDetails(clientIdFromProp);
          // API returns { "cleint_datails": { ... } }
          const clientDetailsToUse = detailedData.cleint_datails;

          if (clientDetailsToUse) {
            setFormData({
              client_id: clientDetailsToUse.client_id || null,
              client_name: clientDetailsToUse.client_name || "",
              contact_phone: clientDetailsToUse.contact_phone || "",
              contact_email: clientDetailsToUse.contact_email || "",
              about: clientDetailsToUse.about || "",
              address: clientDetailsToUse.address || "",
              active_flag: clientDetailsToUse.active_flag === 1, // Convert 1/0 to true/false
            });
          } else {
            // console.warn("UpdateClientDrawer: 'cleint_datails' not found in API response. Response:", detailedData);
            // Handle case where cleint_datails might be missing, though API should ideally always return it
            setFetchDetailsError("Client details structure from API is not as expected.");
            // Fallback to summary data if needed, or initialFormData
            setFormData({
              // Use the passed client prop as a fallback if detailed fetch fails or structure is wrong
              client_id: clientIdFromProp,
              client_name: client?.client_name || "",
              contact_phone: client?.contact_phone || client?.phone_number || "",
              contact_email: client?.contact_email || client?.email || "",
              about: client?.client_about || client?.about || "",
              address: client?.address || "",
              // active_flag: true, // Default if details are missing
            });
          }
        } catch (error) {
          console.error("Failed to fetch client details for editing:", error);
          setFetchDetailsError(error.message || "Could not load client details.");
          // Optionally, pre-fill with summary data if fetch fails but summary is available
          // console.log("UpdateClientDrawer: Error fetching details. Falling back to summary data if available.");
        } finally {
          setIsLoadingDetails(false);
        }
      };
      loadClientDetails();
    } else if (!isOpen) {
      setFormData(initialFormData); // Reset form when drawer closes
      setErrors({});
      setFetchDetailsError("");
      setIsLoadingDetails(false);
    }
  }, [isOpen, client]); // Depend on isOpen and the client prop object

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

  const handleToggleChange = async (newStatus) => {
    // Logic for DEACTIVATING a client via toggle
    if (formData.active_flag === true && newStatus === false && formData.client_id) {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: "Deactivating this client will mark them as inactive. This action can be undone by re-activating them later.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Deactivate Client!',
         cancelButtonText: 'No, cancel',
        customClass: { popup: 'teal-theme' } // Apply teal theme
      });

      if (result.isConfirmed) {
        setIsSubmitting(true); // Indicate an API call is in progress
        setErrors({}); // Clear previous errors
        try {
          // Call the deleteClient service.
          // Assuming remarks are optional or can be a default string.
          // If remarks are mandatory and need user input, this flow would need adjustment.
          await deleteClient(formData.client_id, "Deactivated via toggle switch");
          
          // Update local state to reflect deactivation
          setFormData(prev => ({ ...prev, active_flag: false }));
          
          Swal.fire(
             {
              title: 'Deactivated!',
              text: 'The client has been successfully deactivated.',
              icon: 'success',
              customClass: { popup: 'teal-theme' } // Apply teal theme
            }
          );
          // Notify parent about the deactivation and pass the client_id and new active_flag
          // The full formData might not be relevant here if only deactivation happened.
          onSuccess?.({ client_id: formData.client_id, active_flag: 0 }); 
          onClose(); // Close the drawer as deactivation is a completed action
          return; // Exit early as the action is complete
        } catch (error) {
          console.error("Error deactivating client:", error);
          const errorMessage = error.response?.data?.message || error.message || "Failed to deactivate client.";
          setErrors({ api: errorMessage }); // Show API error
          Swal.fire({ title: 'Error!', text: errorMessage, icon: 'error', customClass: { popup: 'teal-theme' } });
        } finally {
          setIsSubmitting(false);
        }
      }
    } else { 
      // Logic for ACTIVATING a client via toggle (or any other toggle that doesn't fit the deactivation criteria)
      // This only updates the local form state. The actual API call for activation
      // will happen when the main "Update Client" button is pressed.
      setFormData(prev => ({ ...prev, active_flag: newStatus }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Required fields validation
    if (!formData.client_name.trim()) newErrors.client_name = "Client Name is required.";
    if (!formData.contact_phone.trim()) newErrors.contact_phone = "Phone Number is required.";
    // Address is also required based on AddClientDrawer, let's assume it is for update too
    if (!formData.address.trim()) newErrors.address = "Address is required.";

    // Format validations
    if (formData.contact_phone.trim() && !/^\d{10}$/.test(formData.contact_phone)) {
      newErrors.contact_phone = "Please enter a valid 10-digit phone number.";
    }
    // Email is optional, but if provided, it must be valid
    if (formData.contact_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contact_email)) {
      newErrors.contact_email = "Please enter a valid email address.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({}); // Clear errors before submitting
    setIsSubmitting(true);

    const payload = {
      ...formData,
      active_flag: formData.active_flag ? 1 : 0, // Ensure active_flag is 1 or 0
    };

    try {
      // The updateClient service expects the full clientData object including client_id
      const updatedClientData = await updateClient(payload);
      Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Client updated successfully.',
        timer: 2000,
        customClass: { popup: 'teal-theme' },
        showConfirmButton: true,
      });
      onSuccess?.(updatedClientData); // Call onSuccess callback with updated data
      onClose(); // Close drawer on success
    } catch (error) {
      console.error("Error updating client:", error);
      setErrors({ api: error.response?.data?.message || error.message || "Failed to update client." });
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
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center px-5 py-4 border-b">
          <h2 className="text-xl font-semibold text-teal-600">Update Client</h2>
          <button onClick={onClose}>
            <Suspense fallback={<IconFallback />}>
              <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
            </Suspense>
          </button>
        </div>

        {/* Moved ToggleSwitch here, visible when details are not loading and no fetch error */}
        {!isLoadingDetails && !fetchDetailsError && formData.client_id && (
          <div className="px-5 py-4"> {/* Added some padding */}
            <ToggleSwitch
              icon={<FaTimesCircle />} 
              isActive={formData.active_flag}
              onToggle={handleToggleChange}
            />
          </div>
        )}

        {isLoadingDetails ? (
          <div className="flex justify-center items-center h-40 p-5">
            <Spinner />
          </div>
        ) : fetchDetailsError ? (
          <div className="p-5 text-red-500 text-center">
            Error loading details: {fetchDetailsError}
          </div>
        ) : (
          // Removed top padding from form if toggle is present, otherwise keep it
          <form onSubmit={handleSubmit} className={`p-5 space-y-4 ${!isLoadingDetails && !fetchDetailsError && formData.client_id ? 'pt-0' : ''}`}>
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
                disabled={isSubmitting || isLoadingDetails}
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
                disabled={isSubmitting || isLoadingDetails}
              />
              {errors.contact_phone && <p className="text-xs text-red-500 mt-1">{errors.contact_phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-gray-400">(Optional)</span>
              </label>
              <Input
                name="contact_email"
                placeholder="Email"
                type="email"
                value={formData.contact_email}
                onChange={handleChange}
                hasError={!!errors.contact_email}
                disabled={isSubmitting || isLoadingDetails}
              />
              {errors.contact_email && <p className="text-xs text-red-500 mt-1">{errors.contact_email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                About <span className="text-gray-400">(Optional)</span>
              </label>
              <Input
                name="about"
                placeholder="About Client"
                value={formData.about}
                onChange={handleChange}
                isTextarea // Assuming your Input component can handle this prop for a textarea
                rows={3}     // Example for textarea
                hasError={!!errors.about}
                disabled={isSubmitting || isLoadingDetails}
              />
              {errors.about && <p className="text-xs text-red-500 mt-1">{errors.about}</p>}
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
                isTextarea
                rows={3}
                hasError={!!errors.address}
                disabled={isSubmitting || isLoadingDetails}
              />
              {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
            </div>

            {/* Apply fixed height and flex centering to the button itself. */}
            {/* Adjust h-10 (2.5rem) if needed to match your design system's standard button height. */}
            <Button
              type="submit"
              className="w-full px-3 h-10 flex items-center justify-center" // Added h-10
              disabled={isSubmitting || isLoadingDetails}
            >
              {isSubmitting ? (
                <>
                 Updating...
                </>
              ) : (
                "Update Client"
              )}
            </Button>
          </form>
        )}
      </div>
    </>
  );
});
