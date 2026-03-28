import React, { useState, useEffect } from "react";
import { BaseModal, Spinner, Button } from "@components"; // Added Button
import Select from 'react-select'; // Added Select
import { 
  FaTasks, 
  FaCalendarAlt, 
  FaUserPlus , 
  FaProjectDiagram, 
  FaExclamationTriangle,
  FaClock, // For actual_duration and suggested_eta
  FaLink,  // For depends_on_task_id
  FaUserCheck, // For assigned_to
  FaUserEdit // For assigned_by
} from "react-icons/fa"; 
import { getAssociatesList, assignTask } from "@services"; // Import services
import { useAuth } from "@hooks"; // Import useAuth

export const ViewTaskPopup = ({ isOpen, onClose, task: taskData, isLoading, onSuccess }) => {
  const task = taskData;
  const { user: currentUser } = useAuth(); // Get current authenticated user

  const [selectedAssigneeId, setSelectedAssigneeId] = useState("");
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState(null);
  const [assignmentSuccess, setAssignmentSuccess] = useState(false);

  if (!isOpen) return null;

  useEffect(() => {
    if (isOpen) {
      // Reset assignment state when popup opens or task changes
      setSelectedAssigneeId(task?.assigned_to_user_id || ""); // Pre-select current assignee
      setAssignmentError(null);
      setAssignmentSuccess(false);

      const fetchUsers = async () => {
        setIsLoadingUsers(true);
        try {
          const users = await getAssociatesList();
          setAssignableUsers(users.map(u => ({ value: u.user_id, label: u.user_name })));
        } catch (error) {
          console.error("Failed to fetch users for assignment:", error);
          // Optionally set an error state for user fetching
        } finally {
          setIsLoadingUsers(false);
        }
      };
      fetchUsers();
    }
  }, [isOpen, task]);

  const handleAssigneeChange = (selectedOption) => {
    setSelectedAssigneeId(selectedOption ? selectedOption.value : "");
    setAssignmentError(null); // Clear previous errors on change
    setAssignmentSuccess(false);
  };

  const handleAssignTask = async () => {
    if (!selectedAssigneeId || !task?.task_id || !currentUser?.user_id) {
      setAssignmentError("Missing required information for assignment.");
      return;
    }
    setIsAssigning(true);
    setAssignmentError(null);
    setAssignmentSuccess(false);
    try {
      await assignTask({
        task_id: task.task_id,
        assigned_to_user_id: parseInt(selectedAssigneeId, 10),
        assigned_by_user_id: currentUser.user_id,
      });
      setAssignmentSuccess(true);
      // Optionally, call a success callback to refresh the task list or update UI
      onSuccess?.(); // This could trigger a re-fetch in the parent
      // Update the local task data's assignee for immediate UI reflection (optional)
      // This is tricky if the parent re-fetches, as it might cause a flicker.
      // Consider if the onSuccess callback handles UI updates sufficiently.
    } catch (err) {
      setAssignmentError(err.message || "Failed to assign task.");
      console.error("Error assigning task:", err);
    } finally {
      setIsAssigning(false);
    }
  };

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
        ) : !task ? (
          <div className="p-4 text-center text-gray-600">Task details not available.</div>
        ) : (
          <>
            <div className="flex items-center space-x-2 mb-2">
              <FaTasks className="text-teal-600" size={20} />
              <h3 className="text-lg font-semibold">Task Details</h3>
            </div>
            <hr className="mb-4" />

            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex items-start">
                <span className="font-medium min-w-[150px] flex items-center">
                  <FaTasks className="mr-2 text-teal-500" size={14} />
                  Task Name:
                </span>
                <span>{task.task_name}</span>
              </div>

              {/* Assign User Section - MOVED HERE */}
              <div className="pt-2"> {/* Adjusted padding and added bottom border */}
                <h4 className="text-sm font-medium text-gray-700 flex items-center mb-2"> {/* Adjusted heading style */}
                  <FaUserPlus className="mr-2 text-teal-500" size={14} /> {/* Adjusted icon size */}
                  Assign To:
                </h4>
                <div className="flex items-center gap-2 mb-2"> {/* Flex container */}
                  <div className="flex-grow"> {/* Dropdown takes available space */}
                    <Select
                      name="assign_to_user"
                      options={assignableUsers}
                      isLoading={isLoadingUsers}
                      value={assignableUsers.find(opt => opt.value === selectedAssigneeId) || null}
                      onChange={handleAssigneeChange}
                      placeholder="Select User"
                      isClearable
                      className="basic-single text-sm"
                      classNamePrefix="select"
                      styles={{
                        menu: (provided) => ({ ...provided, zIndex: 9999 }),
                        control: (base) => ({ ...base, minHeight: '30px', height: '30px' }),
                        valueContainer: (base) => ({ ...base, height: '30px', padding: '0 6px' }),
                        input: (base) => ({ ...base, margin: '0px' }),
                        indicatorSeparator: () => ({ display: 'none' }),
                        indicatorsContainer: (base) => ({ ...base, height: '30px' })
                      }}
                    />
                  </div>
                  <Button
                    onClick={handleAssignTask}
                    disabled={isAssigning || !selectedAssigneeId || selectedAssigneeId === (task?.assigned_to_user_id || "")}
                    className="text-xs py-1 px-2 flex-shrink-0" // Adjusted button padding and text size, prevent shrinking
                  >
                    {isAssigning ? "Assigning..." : "Save"} {/* Shortened button text */}
                  </Button>
                </div>
                {/* {assignmentError && <p className="text-xs text-red-500 mt-1 mb-1">{assignmentError}</p>}
                {assignmentSuccess && <p className="text-xs text-green-500 mt-1 mb-1">Task assigned successfully!</p>} */}
              </div>

              <div className="flex items-start">
                <span className="font-medium min-w-[150px] flex items-center">
                  <FaProjectDiagram className="mr-2 text-teal-500" size={14} />
                  Project:
                </span>
                <span>{task.project_name} </span>
              </div>

              {task.project_description && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaProjectDiagram className="mr-2 text-teal-500" size={14} />
                     Project Desc:
                  </span>
                  <span className="whitespace-pre-line">{task.project_description}</span>
                </div>
              )}

              <div className="flex items-start">
                <span className="font-medium min-w-[150px] flex items-center">
                  <FaExclamationTriangle className="mr-2 text-teal-500" size={14} />
                  Priority:
                </span>
                <span className={`px-2 py-1 rounded text-xs ${
                  task.priority === "High" ? "bg-red-100 text-red-800" :
                  task.priority === "Medium" ? "bg-yellow-100 text-yellow-800" :
                  "bg-green-100 text-green-800"
                }`}>
                  {task.priority}
                </span>
              </div>

              <div className="flex items-start">
                <span className="font-medium min-w-[150px] flex items-center">
                  <FaCalendarAlt className="mr-2 text-teal-500" size={14} />
                  Due Date:
                </span>
                <span>{task.due_date || "N/A"}</span>
              </div>

              {task.description && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaTasks className="mr-2 text-teal-500" size={14} />
                    Description:
                  </span>
                  <span className="whitespace-pre-line">{task.description}</span>
                </div>
              )}

              {task.suggested_eta && ( // Changed from suggested_estimation_time
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaClock className="mr-2 text-teal-500" size={14} />
                    Suggested ETA:
                  </span>
                  <span>{task.suggested_eta}</span>
                </div>
              )}

              {task.actual_duration && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaClock className="mr-2 text-teal-500" size={14} />
                    Actual Duration:
                  </span>
                  <span>{task.actual_duration}</span>
                </div>
              )}

              {/* {(task.depends_on_task_id !== undefined && task.depends_on_task_id !== 0) && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaLink className="mr-2 text-teal-500" size={14} />
                    Depends On:
                  </span>
                  <span>Task ID: {task.depends_on_task_id}</span>
                </div>
              )} */}

              {task.task_status && ( // Changed from task.status
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaTasks className="mr-2 text-teal-500" size={14} />
                    Task Status:
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    task.task_status === "Completed" ? "bg-green-100 text-green-800" :
                    task.task_status === "In Progress" ? "bg-blue-100 text-blue-800" :
                    task.task_status === "On Hold" ? "bg-yellow-100 text-yellow-800" :
                    task.task_status === "Blocked" ? "bg-red-100 text-red-800" :
                    "bg-gray-100 text-gray-800"
                  }`}>
                    {task.task_status}
                  </span>
                </div>
              )}

              {task.assigned_to_user_name && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaUserCheck className="mr-2 text-teal-500" size={14} />
                    Assigned To:
                  </span>
                  <span>
                    {task.assigned_to_user_name} ({task.assigned_to_user_role} - {task.assigned_to_user_designation})
                    <br />
                    <a href={`mailto:${task.assigned_to_user_email}`} className="text-blue-600 hover:underline">{task.assigned_to_user_email}</a>
                  </span>
                </div>
              )}

              {task.assigned_by_user_name && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaUserEdit className="mr-2 text-teal-500" size={14} />
                    Assigned By:
                  </span>
                  <span>
                    {task.assigned_by_user_name} ({task.assigned_by_user_role} - {task.assigned_by_user_designation})
                    <br />
                    <a href={`mailto:${task.assigned_by_user_email}`} className="text-blue-600 hover:underline">{task.assigned_by_user_email}</a>
                  </span>
                </div>
              )}

              {task.assignment_status && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaTasks className="mr-2 text-teal-500" size={14} />
                    Assignment Status:
                  </span>
                  <span>{task.assignment_status}</span>
                </div>
              )}

              {task.is_blocked !== undefined && (
                <div className="flex items-start">
                  <span className="font-medium min-w-[150px] flex items-center">
                    <FaExclamationTriangle className="mr-2 text-red-500" size={14} />
                    Blocked:
                  </span>
                  <span>{task.is_blocked ? "Yes" : "No"}</span>
                </div>
              )}

              

            </div>
          </>
        )}
      </div>

      {/* Footer Close Button - moved outside the conditional rendering of task details */}
      {/* This ensures the close button is always available if the modal is open */}
      {!isLoading && !task && ( // Show close button even if task details are not available yet but not loading
        <div className="text-right mt-6">
          <button
            onClick={onClose}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition"
          >
            Close
          </button>
        </div>
      )}
      {/* If task is loaded, the close button is part of the main flow or can be added here too if preferred */}
    </BaseModal>
  );
};