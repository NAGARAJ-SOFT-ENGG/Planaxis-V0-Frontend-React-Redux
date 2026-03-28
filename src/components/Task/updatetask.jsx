import { memo, useState, useEffect, Suspense, lazy } from "react";
import { Input, Button, DatePickerComponent } from "@components";
import Select from 'react-select'
// Import services - you'll need an updateTask service
import { getAssociatesList, getProjects, getTasksByUser, viewParticularTaskByIdV1_0, updateTask } from '@services'; // Added updateTask

const LazyXMarkIcon = lazy(() =>
  import("@heroicons/react/24/outline").then(mod => ({ default: mod.XMarkIcon }))
);
const IconFallback = () => <div className="w-6 h-6" />;

const initialFormData = {
  task_id: null, // For identifying the task to update
  user_id: "",
  project_id: "",
  task_name: "",
  description: "",
  priority: "", // Default to empty, let pre-fill handle it
  suggested_estimation_time: "",
  due_date: null,
  depends_on_task_id: "",
  status: "", // Added status
};

const formatDateToPayload = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  return `${day}-${month}-${year}`;
};

const validateTimeFormat = (timeString) => {
  if (!timeString) return true;
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(timeString);
};

export const UpdateTaskDrawer = memo(({ isOpen, onClose, task, onSuccess }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({}); // Changed from formError to errors object
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [assignableProjects, setAssignableProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [assignableDependencyTasks, setAssignableDependencyTasks] = useState([]);
  const [isLoadingDependencyTasks, setIsLoadingDependencyTasks] = useState(false);

  // Added state for loading initial task details
  const [isLoadingTaskDetails, setIsLoadingTaskDetails] = useState(false);

  const priorityOptions = [
    { value: "High", label: "High" },
    { value: "Medium", label: "Medium" },
    { value: "Low", label: "Low" }
  ];

  // Define status options - these should align with possible task_status values from your API
  const statusOptions = [
    { value: "Pending", label: "Pending" },
    { value: "In Progress", label: "In Progress" },
    { value: "Completed", label: "Completed" },
    { value: "On Hold", label: "On Hold" },
    { value: "Blocked", label: "Blocked" },
    { value: "Assigned", label: "Assigned" }, // Ensure all relevant statuses are here
  ];
  // Effect to fetch detailed task data and pre-fill the form
  useEffect(() => {
    const fetchTaskDetails = async () => {
      if (task && task.task_id && isOpen) {
        setIsLoadingTaskDetails(true);
        setErrors({}); // Clear previous errors
        try {
          const detailedTask = await viewParticularTaskByIdV1_0(task.task_id);
          setFormData({
            task_id: detailedTask.task_id || null,
            user_id: detailedTask.assigned_to_user_id || "", // Use assigned_to_user_id
            project_id: detailedTask.project_id || "",
            task_name: detailedTask.task_name || "",
            description: detailedTask.description || "",
            priority: detailedTask.priority || "",
            suggested_estimation_time: detailedTask.suggested_eta || "", // Use suggested_eta
            // API due_date is DD-MM-YYYY, convert to Date object
            due_date: detailedTask.due_date ? new Date(detailedTask.due_date.split('-').reverse().join('-')) : null,
            depends_on_task_id: detailedTask.depends_on_task_id || "",
            status: detailedTask.task_status || "", // Pre-fill status
          });
        } catch (error) {
          console.error("Failed to fetch task details for update:", error);
          setErrors({ api: "Could not load task details. " + (error.message || "") });
        } finally {
          setIsLoadingTaskDetails(false);
        }
      } else if (!isOpen) { // Reset form if drawer is closed
        setFormData(initialFormData);
        setErrors({});
      }
    };
    fetchTaskDetails();
  }, [task, isOpen]);

  useEffect(() => {
    // Fetch dropdown data only when the drawer is open AND formData.task_id is available (meaning task details have been loaded)
    if (isOpen && formData.task_id) { 
      const fetchUsers = async () => {
        setIsLoadingUsers(true);
        try {
          const users = await getAssociatesList();
          setAssignableUsers(users.map(user => ({ value: user.user_id, label: user.user_name })));
        } catch (error) {
          console.error("Failed to fetch users:", error);
        } finally {
          setIsLoadingUsers(false);
        }
      };

      const fetchProjectsData = async () => {
        setIsLoadingProjects(true);
        try {
          const projects = await getProjects();
          setAssignableProjects(projects.map(proj => ({ value: proj.project_id, label: proj.project_name })));
        } catch (error) {
          console.error("Failed to fetch projects:", error);
        } finally {
          setIsLoadingProjects(false);
        }
      };

      const fetchDependencyTasksData = async () => {
        setIsLoadingDependencyTasks(true);
        try {
          const tasksForDependency = await getTasksByUser(); 
          
          const mappedDependencyTasks = Array.isArray(tasksForDependency)
            ? tasksForDependency
                .filter(depTask => depTask.task_id !== formData.task_id) // Exclude current task from dependencies
                .map(depTask => ({ 
                    value: depTask.task_id, 
                    label: depTask.task_name 
                  }))
            : [];
          setAssignableDependencyTasks(mappedDependencyTasks);
        } catch (error) {
          console.error("Failed to fetch dependency tasks:", error);
          setAssignableDependencyTasks([]);
        } finally {
          setIsLoadingDependencyTasks(false);
        }
      };

      // Fetch dropdown data only if not already loading task details (to avoid race conditions with formData)
      fetchUsers();
      fetchProjectsData();
      fetchDependencyTasksData();
    }
  }, [isOpen, formData.task_id]); // Add formData.task_id to dependency array
  
  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) {
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const handleSelectChange = (selectedOption, { name }) => {
    setFormData((prev) => ({
      ...prev,
      [name]: selectedOption ? selectedOption.value : ""
    }));
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) {
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const handleDateChange = (date, name) => {
    setFormData(prev => ({ ...prev, [name]: date }));
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) {
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.task_name.trim()) newErrors.task_name = "Task name is required.";
    if (!formData.project_id) newErrors.project_id = "Project is required.";
    if (!formData.priority) newErrors.priority = "Priority is required."; 
    if (!formData.status) newErrors.status = "Status is required."; 

    if (formData.suggested_estimation_time && !validateTimeFormat(formData.suggested_estimation_time)) {
      newErrors.suggested_estimation_time = "Please enter time in HH:MM format (e.g., 02:30).";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({}); // Clear errors before submitting
    const payload = {
      task_id: formData.task_id, // Must be included as per your API spec
      task_name: formData.task_name,
      description: formData.description,
      priority: formData.priority,
      suggested_estimation_time: formData.suggested_estimation_time,
      due_date: formatDateToPayload(formData.due_date),
      depends_on_task_id: formData.depends_on_task_id ? parseInt(formData.depends_on_task_id, 10) : 0, 
      task_status: formData.status,
      team_id:10000
      // user_id (assignee) and project_id are not in the provided update payload structure.
      // If your API needs them for update, add them here.
      // For example:
      // user_id: formData.user_id ? parseInt(formData.user_id, 10) : null, 
      // project_id: formData.project_id ? parseInt(formData.project_id, 10) : null,
    };

    setIsSubmitting(true);
    try {
      const updatedTaskResponse = await updateTask(payload); 
      console.log("Task updated successfully:", updatedTaskResponse);
      // Assuming the API returns the updated task object or a success message.
      // You might want to pass updatedTaskResponse (or a mapped version of it) to onSuccess.
      onSuccess?.(updatedTaskResponse) ?? onClose(); // Call onSuccess with the response
    } catch (error) {
      console.error("Error updating task:", error);
      setErrors({ api: 
        error.response?.data?.message || 
        error.message || 
        "Failed to update task."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-40 z-40" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out">
        <div className="flex justify-between items-center px-5 py-4 border-b">
          <h2 className="text-xl font-semibold text-teal-600">Update Task</h2>
          <button onClick={onClose}>
            <Suspense fallback={<IconFallback />}>
              <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
            </Suspense>
          </button>
        </div>

        {isLoadingTaskDetails ? (
          <div className="p-5 text-center">Loading task details...</div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto h-[calc(100vh-120px)]"> {/* Adjust height as needed */}
          {errors.api && <p className="text-sm text-red-500 mb-3">{errors.api}</p>}

          <div>
            <label htmlFor="task_name" className="block text-sm font-medium text-gray-700 mb-1">
              Task Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="task_name"
              name="task_name"
              placeholder="Enter task name"
              value={formData.task_name}
              onChange={handleChange}
              hasError={!!errors.task_name}
            />
            {errors.task_name && <p className="text-xs text-red-500 mt-1">{errors.task_name}</p>}
          </div>

          <div>
            <label htmlFor="project_id" className="block text-sm font-medium text-gray-700 mb-1">
              Project <span className="text-red-500">*</span>
            </label>
            <Select
              inputId="project_id"
              name="project_id"
              placeholder="Select Project"
              options={assignableProjects}
              value={assignableProjects.find(opt => opt.value === formData.project_id)}
              onChange={handleSelectChange}
              isLoading={isLoadingProjects}
              className={`basic-single ${errors.project_id ? 'select-error' : ''}`}
              classNamePrefix="select"
              styles={{ control: (base, state) => ({ ...base, borderColor: errors.project_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.project_id && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.project_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' }}) }}
            />
            {errors.project_id && <p className="text-xs text-red-500 mt-1">{errors.project_id}</p>}
          </div>

          <div>
            <label htmlFor="user_id" className="block text-sm font-medium text-gray-700 mb-1">
              Assign to User <span className="text-gray-400 text-xs">(optional)</span>
            </label>
            <Select
              inputId="user_id"
              name="user_id"
              placeholder="Select User"
              options={assignableUsers}
              value={assignableUsers.find(opt => opt.value === formData.user_id)}
              isLoading={isLoadingUsers}
              onChange={handleSelectChange}
              isClearable
              className="basic-single"
              classNamePrefix="select"
            />
             {/* No error display for optional field unless specific validation is added */}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <Input
              id="description"
              name="description"
              placeholder="Enter task description"
              value={formData.description}
              onChange={handleChange}
              isTextarea
              rows={3}
              hasError={!!errors.description}
            />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority <span className="text-red-500">*</span>
            </label>
            <Select
              inputId="priority"
              name="priority"
              placeholder="Select Priority"
              options={priorityOptions}
              value={priorityOptions.find(opt => opt.value === formData.priority)}
              onChange={handleSelectChange}
              className={`basic-single ${errors.priority ? 'select-error' : ''}`}
              classNamePrefix="select"
              styles={{ control: (base, state) => ({ ...base, borderColor: errors.priority ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.priority && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.priority ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' }}) }}
            />
            {errors.priority && <p className="text-xs text-red-500 mt-1">{errors.priority}</p>}
          </div>

          <div>
            <label htmlFor="suggested_estimation_time" className="block text-sm font-medium text-gray-700 mb-1">
              Estimated Time <span className="text-gray-400 text-xs">(HH:MM)</span>
            </label>
            <Input
              id="suggested_estimation_time"
              name="suggested_estimation_time"
              placeholder="e.g., 02:30"
              value={formData.suggested_estimation_time}
              onChange={handleChange}
              pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$"
              title="Please enter time in HH:MM format"
              hasError={!!errors.suggested_estimation_time}
            />
            {errors.suggested_estimation_time && <p className="text-xs text-red-500 mt-1">{errors.suggested_estimation_time}</p>}
          </div>

          <div>
            <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <DatePickerComponent
              id="due_date"
              name="due_date"
              placeholderText="Due Date"
              selected={formData.due_date}
              onChange={(date) => handleDateChange(date, "due_date")}
              hasError={!!errors.due_date}
            />
            {errors.due_date && <p className="text-xs text-red-500 mt-1">{errors.due_date}</p>}
          </div>

          <div>
            <label htmlFor="depends_on_task_id" className="block text-sm font-medium text-gray-700 mb-1">
              Depends on Task <span className="text-gray-400 text-xs">(optional)</span>
            </label>
            <Select
              inputId="depends_on_task_id"
              name="depends_on_task_id"
              placeholder="Select Task"
              isClearable
              options={assignableDependencyTasks}
              value={assignableDependencyTasks.find(opt => opt.value === formData.depends_on_task_id)}
              onChange={handleSelectChange}
              isLoading={isLoadingDependencyTasks}
              className="basic-single"
              classNamePrefix="select"
            />
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <Select
              inputId="status"
              name="status"
              placeholder="Select Status"
              options={statusOptions}
              value={statusOptions.find(opt => opt.value === formData.status)}
              onChange={handleSelectChange}
              className={`basic-single ${errors.status ? 'select-error' : ''}`}
              classNamePrefix="select"
              styles={{ control: (base, state) => ({ ...base, borderColor: errors.status ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.status && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.status ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' }}) }}
            />
            {errors.status && <p className="text-xs text-red-500 mt-1">{errors.status}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Updating..." : "Update Task"}
          </Button>
          </form>
        )}
      </div>
    </>
  );
});