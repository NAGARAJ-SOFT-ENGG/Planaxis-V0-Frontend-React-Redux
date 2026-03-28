// viewprojectpopup.jsx
import React, { useState, useEffect } from "react";
import { BaseModal, Spinner, Button } from "@components";
import {
  FaFolderOpen,
  FaUserTie,
  FaInfoCircle,
  FaCalendarAlt,
  FaCalendarCheck,
  FaTasks,
  FaExclamationTriangle,
  FaUsers,
  FaChartLine,
  FaClipboardList,
  FaUserShield, // For Product Manager
  FaUserCog,    // For Team Lead
} from "react-icons/fa";
import {
  HiOutlineOfficeBuilding,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineUsers // For Team Name
} from "react-icons/hi";
import { getProjectDetails } from "@services"; // Import the service

const DetailRow = ({ icon, label, value, valueClassName, showBorder = true, isSubSection = false }) => (
  <div className={`flex items-start py-2 ${showBorder ? 'border-b border-gray-200' : ''} ${isSubSection ? 'pl-4' : ''}`}>
    <span className={`font-medium min-w-[150px] sm:min-w-[180px] flex items-center text-gray-600 text-sm ${isSubSection ? 'text-xs' : ''}`}>
      {React.cloneElement(icon, { className: "mr-3 text-primary", size: 16 })}
      {label}:
    </span>
    <span className={`text-sm text-gray-800 break-words ${valueClassName || ''}`}>
      {value || "N/A"}
    </span>
  </div>
);

export const ViewProjectPopup = ({ isOpen, onClose, projectId }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true); 
  const [error, setError] = useState(null);

  const fetchDetails = async (id) => {
    console.log("[ViewProjectPopup] fetchDetails called with ID:", id);
    if (!id) {
      console.warn("[ViewProjectPopup] fetchDetails: No ID provided, aborting fetch.");
      setError("Project ID is missing.");
      setIsLoading(false);
      return;
    }
    try {
      console.log("[ViewProjectPopup] Calling getProjectDetails service...");
      const data = await getProjectDetails(id);
      console.log("[ViewProjectPopup] Data received from getProjectDetails service:", data);

      if (data) {
        setProjectData(data);
        console.log("[ViewProjectPopup] projectData state UPDATED. Project Name from state (after update):", data.project_name);
      } else {
        console.warn("[ViewProjectPopup] Service returned null or undefined data. projectData will be null.");
        setProjectData(null); 
      }
    } catch (err) {
      console.error("[ViewProjectPopup] Error during fetchDetails execution:", err);
      setError(err.message || "Failed to fetch project details.");
    } finally {
      console.log("[ViewProjectPopup] fetchDetails finally block. Setting isLoading to false.");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log(`[ViewProjectPopup] useEffect triggered. isOpen: ${isOpen}, projectId: ${projectId}`);
    if (isOpen && projectId) {
      console.log("[ViewProjectPopup] useEffect: Conditions met (isOpen && projectId). Preparing to fetch.");
      setIsLoading(true); 
      setError(null);     
      setProjectData(null); 
      fetchDetails(projectId);
    } else if (!isOpen) {
      console.log("[ViewProjectPopup] useEffect: Popup closed (isOpen is false). Resetting state.");
      setProjectData(null);
      setIsLoading(false);
      setError(null);
    } else if (isOpen && !projectId) { 
      console.warn("[ViewProjectPopup] useEffect: Popup open but no projectId. Setting error and stopping load.");
      setIsLoading(false); 
      setError("Project ID is missing.");
      setProjectData(null);
    }
  }, [isOpen, projectId]);

  if (!isOpen) {
    return null;
  }

  const renderContent = () => {
    console.log(`[ViewProjectPopup] renderContent called. Current state - isLoading: ${isLoading}, error: ${error}, projectData:`, projectData ? { ...projectData } : null);

    if (isLoading) {
      console.log("[ViewProjectPopup] Rendering: Spinner");
      return <div className="flex justify-center items-center h-48"><Spinner /></div>;
    }
    if (error) {
      console.log("[ViewProjectPopup] Rendering: Error message -", error);
      return (
        <div className="text-red-500 text-center p-4">
          Error: {error} <br />
          <Button onClick={() => {
            console.log("[ViewProjectPopup] Retry button clicked.");
            fetchDetails(projectId); // Ensure setIsLoading(true) is called if you want immediate spinner on retry
          }} className="mt-2">Retry</Button>
        </div>
      );
    }
    if (!projectData) {
      console.log("[ViewProjectPopup] Rendering: 'No project details available' (projectData is falsy).");
      return <div className="text-gray-500 text-center p-4">No project details available.</div>;
    }

    console.log("[ViewProjectPopup] Rendering: Project Data. Project Name:", projectData.project_name);
    return (
      <>
        {/* Project Information */}
        <div className="space-y-1">
          <DetailRow icon={<FaClipboardList />} label="Project Name" value={projectData.project_name} showBorder={false} />
          <DetailRow icon={<FaInfoCircle />} label="Description" value={projectData.description} valueClassName="whitespace-pre-line" showBorder={false}/>
          {/* ... other DetailRow components ... */}
          <DetailRow icon={<FaCalendarAlt />} label="Start Date" value={projectData.start_date} showBorder={false}/>
          <DetailRow icon={<FaCalendarCheck />} label="End Date" value={projectData.end_date} showBorder={false}/>
          <DetailRow
            icon={<FaTasks />}
            label="Status"
            value={
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                projectData.project_status === "Active" ? "bg-green-100 text-green-700" :
                projectData.project_status === "Completed" ? "bg-blue-100 text-blue-700" :
                projectData.project_status === "On Hold" ? "bg-yellow-100 text-yellow-700" :
                projectData.project_status === "Planning" ? "bg-purple-100 text-purple-700" :
                "bg-gray-100 text-gray-700"
              }`}>
                {projectData.project_status || "N/A"}
              </span>
            }
            showBorder={false}
          />
          <DetailRow
            icon={<FaExclamationTriangle />}
            label="Priority"
            value={
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                projectData.priority?.toLowerCase().includes("high") ? "bg-red-100 text-red-700" :
                projectData.priority?.toLowerCase().includes("medium") ? "bg-yellow-100 text-yellow-700" :
                projectData.priority?.toLowerCase().includes("low") ? "bg-green-100 text-green-700" :
                "bg-gray-100 text-gray-700"
              }`}>
                {projectData.priority || "N/A"}
              </span>
            }
            showBorder={false}
          />
          {projectData.progress_percentage !== undefined && (
            <DetailRow
              icon={<FaChartLine />}
              label="Progress"
              value={`${projectData.progress_percentage}%`}
              showBorder={false}
            />
          )}
        </div>

        {/* Team Details */}
        {projectData.team_details && (
          <div className="mt-6 pt-4 border-t border-gray-300">
            <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
              <HiOutlineUsers className="mr-2 text-primary" size={18} />
              Team Information
            </h4>
            <div className="space-y-1">
              <DetailRow icon={<HiOutlineUsers />} label="Team Name" value={projectData.team_details.team_name} showBorder={false} />
              {projectData.team_details.product_manager && (
                <DetailRow icon={<FaUserShield />} label="Product Manager" value={projectData.team_details.product_manager} showBorder={false} />
              )}
              {projectData.team_details.team_lead && (
                <DetailRow icon={<FaUserCog />} label="Team Lead" value={projectData.team_details.team_lead} showBorder={false} />
              )}
              {Array.isArray(projectData?.team_details?.developers) && projectData.team_details.developers.length > 0 ? (
  <DetailRow
    icon={<FaUsers />}
    label="Developers"
    value={`${projectData.team_details.developers.map(dev => dev.developer_name).join(", ")}`}
    showBorder={false}
  />
) : (
  <p className="text-sm text-gray-500 pl-4 py-2">No developers assigned.</p>
)}

            </div>
          </div>
        )}

        {/* Client Details */}
        {projectData.client_name && ( 
          <div className="mt-6 pt-4 border-t border-gray-300">
            <h4 className="text-md font-semibold text-gray-800 mb-3 flex items-center">
              <HiOutlineOfficeBuilding className="mr-2 text-primary" size={18} />
              Client Information
            </h4>
            <div className="space-y-1">
              <DetailRow icon={<FaUserTie />} label="Client Name" value={projectData.client_name} showBorder={false}/>
            {projectData.client_email && (
              <DetailRow icon={<HiOutlineMail />} label="Client Email" value={projectData.client_email} showBorder={false}/>
            )}
            {projectData.client_phone && (
              <DetailRow icon={<HiOutlinePhone />} label="Client Phone" value={projectData.client_phone} showBorder={false}/>
            )}
          </div>
        </div>
        )}

        {/* Footer Button */}
        {/* <div className="text-right mt-8 pt-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition"
          >
            Close
          </button>
        </div> */}
      </>
    );
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose}>
      <div className="relative p-2">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl font-bold"
          aria-label="Close modal"
        >
          &times;
        </button>
        <div className="flex items-center space-x-3 mb-3">
          <FaFolderOpen className="text-primary" size={20} />
          <h3 className="text-lg font-semibold text-gray-800">Project Details</h3>
        </div>
        <hr className="mb-5 border-gray-300" />
        {renderContent()}
      </div>
    </BaseModal>
  );
};
