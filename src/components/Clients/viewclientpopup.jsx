import React from "react";
import { BaseModal, Spinner } from "@components";
import { FaUser } from "react-icons/fa";

export const ViewClientPopup = ({ isOpen, onClose, client: clientData, isLoading }) => {
  const client = clientData;

  if (!isOpen) return null;

  return (
    <BaseModal isOpen={isOpen} onClose={onClose}>
      <div className="relative mb-4">
        {/* Top-right close button */}
        <button
          onClick={onClose}
          className="absolute top-0 right-0 text-gray-400 hover:text-gray-700 text-xl font-bold m-2"
          aria-label="Close"
        >
          &times;
        </button>

        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Spinner />
          </div>
        ) : !client ? (
          <div className="p-4 text-center text-gray-600">Client details not available.</div>
        ) : (
          <>
            <div className="flex items-center space-x-2 mb-2">
              <FaUser className="text-primary" size={20} />
              <h3 className="text-lg font-semibold">Client Details</h3>
            </div>
            <hr className="mb-4" />

            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <span className="font-medium">Name:</span> {client.client_name}
              </div>
              {client.client_about && (
                <div>
                  <span className="font-medium">About:</span> {client.client_about}
                </div>
              )}
              <div>
                <span className="font-medium">Email:</span>{" "}
                {client.contact_email || client.email || "N/A"}
              </div>
              <div>
                <span className="font-medium">Mobile:</span>{" "}
                {client.phone_number || client.contact_phone || "N/A"}
              </div>
              {client.project_name && (
                <div>
                  <span className="font-medium">Project:</span> {client.project_name}
                </div>
              )}
              <div>
                <span className="font-medium">Address:</span>{" "}
                {client.address || "N/A"}
              </div>
            </div>
          </>
        )}
      </div>

      {!isLoading && (
        <div className="text-right mt-6">
          <button
            onClick={onClose}
            className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition"
          >
            Close
          </button>
        </div>
      )}
    </BaseModal>
  );
};
