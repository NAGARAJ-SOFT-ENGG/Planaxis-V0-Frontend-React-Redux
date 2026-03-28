import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom'; // Import useParams
import {
  FaPhone,
  FaEnvelope,
  FaUserTag,
  FaTimesCircle
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import { Avatar } from '@assets';
import { ToggleSwitch, Spinner } from '@components'; // Added Spinner
import { getUserProfile, suspendUser } from '@services/associatesService'; // Import services

export const ProfileCard = () => {
  const { associateId } = useParams(); // Get associateId from URL
  const [userDetails, setUserDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLoadingToggle, setIsLoadingToggle] = useState(false);
  const [toggleError, setToggleError] = useState(null); // Keep for potential future use

  useEffect(() => {
    if (associateId) {
      setIsLoading(true);
      setError(null);
      getUserProfile(associateId)
        .then(data => {
          setUserDetails(data);
        })
        .catch(err => {
          setError(err.message || "Failed to fetch user profile.");
          console.error("Error fetching user profile in ProfileCard:", err);
        })
        .finally(() => setIsLoading(false));
    }
  }, [associateId]);

  const {
    user_id,
    user_name,
    user_mobile,    // Changed from phone_number
    user_email,     // Changed from email
    user_designation, // Changed from designation
    user_role,      // Changed from role
    user_address,   // Added user_address
    // employeeImg, // Assuming API doesn't provide this directly for now
    active_flag = true, // Assuming API might provide this, defaulting to true
  } = userDetails || {}; // Provide default empty object if userDetails is null

  const [isActive, setIsActive] = useState(active_flag);

  useEffect(() => {
    setIsActive(active_flag);
  }, [active_flag, userDetails]); // Added userDetails to dependencies

  const displayName = user_name
    ?.split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ') || 'N/A';

  const handleToggle = async (newDesiredStatus) => {
    if (!userDetails?.user_id) {
      Swal.fire('Error', 'User details not available.', 'error');
      return;
    }

    const actionText = newDesiredStatus ? 'activate' : 'suspend';
    const result = await Swal.fire({
      title: `Are you sure?`,
      text: `Do you want to ${actionText} ${displayName}?`,
      icon: 'warning',
      showCancelButton: true,
      // confirmButtonColor: '#0d9488', // This primarily sets button background. Use customClass for more control.
      // cancelButtonColor: '#d33',    // Default cancel button color.
      confirmButtonText: `Yes, ${actionText} user!`,
      cancelButtonText: 'No, cancel',
      customClass: {
        popup: 'teal-theme', // Apply our custom theme to the popup
        // confirmButton: 'your-custom-confirm-button-class', // More specific if needed
        // cancelButton: 'your-custom-cancel-button-class', // More specific if needed
      }
    });

    if (result.isConfirmed) {
      setIsLoadingToggle(true);
      setToggleError(null);

      const payload = {
        user_id: userDetails.user_id,
        active_flag: newDesiredStatus ? 1 : 0,
      };

      try {
        await suspendUser(payload); // Call the corrected service function
        setIsActive(newDesiredStatus);
        // Update userDetails to reflect the change, ensuring the UI is consistent
        setUserDetails(prevDetails => ({
          ...prevDetails,
          active_flag: newDesiredStatus,
        }));
        Swal.fire(
          'Success!',
          `User ${displayName} has been ${actionText}d.`,
          'success',
          { // Apply custom class to success popups too
            customClass: { popup: 'teal-theme' }
          }
        );
      } catch (err) {
        const errorMessage = err.response?.data?.message || err.message || `Failed to ${actionText} user.`;
        setToggleError(errorMessage);
        Swal.fire(
          'Error!',
          errorMessage,
          'error',
          { // Apply custom class to error popups too
            customClass: { popup: 'teal-theme' }
          }
        );
        console.error(`Error ${actionText}ing user:`, err);
      } finally {
        setIsLoadingToggle(false);
      }
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center py-8"><Spinner /></div>;
  }

  if (error) {
    return <p className="text-red-500 text-center py-5">Error loading profile: {error}</p>;
  }

  if (!userDetails) {
    return <p className="text-center text-gray-500 py-5">No user details to display.</p>;
  }

  return (
    <div className="bg-white shadow rounded-lg p-8 max-w-md mx-auto">
      <div className="flex flex-col items-center text-center">
        <div className="w-28 h-28 rounded-full bg-gray-200 overflow-hidden border-4 border-teal-500">
          <img
            src={Avatar} // Using default Avatar, as employeeImg is not in the new API response
            alt={displayName}
            className="w-full h-full object-cover"
          />
        </div>
        <h3 className="mt-5 text-2xl font-bold text-gray-800">{displayName}</h3>
        <p className="text-base text-teal-600">{user_designation || 'N/A'}</p>
        <span className="text-xs mt-2 text-green-700 bg-green-100 px-4 py-1 rounded-full">
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="mt-8 space-y-5 text-base text-gray-700">
        <InfoRow label="Role" value={user_role || 'N/A'} icon={<FaUserTag />} />
        <InfoRow
          label="Phone Number"
          value={
            user_mobile ? (
              <a href={`tel:${user_mobile}`} className="text-blue-600 hover:underline">
                {user_mobile}
              </a>
            ) : 'N/A'
          }
          icon={<FaPhone />}
        />
        <InfoRow
          label="Email"
          value={
            user_email ? (
              <a href={`mailto:${user_email}`} className="text-blue-600 hover:underline">
                {user_email}
              </a>
            ) : 'N/A'
          }
          icon={<FaEnvelope />}
        />
        {user_address && <InfoRow label="Address" value={user_address} icon={null /* Or an address icon */} />}
      </div>

      <div className="mt-4">
        <ToggleSwitch
          icon={<FaTimesCircle />}
          isActive={isActive}
          onToggle={handleToggle}
          disabled={isLoadingToggle} 
        />
         {toggleError && (
          <p className="text-sm text-red-500 mt-2 text-center">{toggleError}</p>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value, icon }) => (
  <div className="flex items-start gap-4">
    {icon && <div className="text-teal-500 mt-1">{icon}</div>}
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-base font-medium">{value}</p>
    </div>
  </div>
);
