import { memo, useState, Suspense, lazy, useEffect } from "react";
import { Input, Button, DatePickerComponent } from "@components";
import Select from 'react-select';
import { createTask, getTasksByUser } from '@services';
import { useAuth } from "@hooks"; // Import useAuth
import { getAssociatesList } from '@services';
import { getProjects } from '@services';

const LazyXMarkIcon = lazy(() =>
  import("@heroicons/react/24/outline").then(mod => ({ default: mod.XMarkIcon }))
);
const IconFallback = () => <div className="w-6 h-6" />;

const initialFormData = {
  user_id: "",
  project_id: "",
  task_name: "",
  description: "",
  priority: "",
  suggested_estimation_time: "",
  due_date: null,
  depends_on_task_id: ""
};

const formatDateToPayload = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  return `${day}-${month}-${year}`;
};

// Helper function to validate time format (HH:MM)
const validateTimeFormat = (timeString) => {
  if (!timeString) return true;
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(timeString);
};

export const AddTaskDrawer = memo(({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth(); // Get user from AuthContext
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({}); // Changed from formError to errors object
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [assignableProjects, setAssignableProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [assignableDependencyTasks, setAssignableDependencyTasks] = useState([]);
  const [isLoadingDependencyTasks, setIsLoadingDependencyTasks] = useState(false);

  // Priority options remain static for now
  const priorityOptions = [
    { value: "High", label: "High" },
    { value: "Medium", label: "Medium" },
    { value: "Low", label: "Low" }
  ];

  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        setIsLoadingUsers(true);
        try {
          const users = await getAssociatesList();
          setAssignableUsers(users.map(user => ({ value: user.user_id, label: user.user_name })));
        } catch (error) {
          console.error("Failed to fetch users for assignment:", error);
        } finally {
          setIsLoadingUsers(false);
        }
      };

      const fetchProjectsData = async () => {
        setIsLoadingProjects(true);
        try {
          const projects = await getProjects(); // Fetches {project_list: [...]}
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
          // getTasksByUser returns a flat array of tasks: [{task_id: ..., task_name: ...}, ...]
          const tasksForDependency = await getTasksByUser();
          
          // Ensure tasksForDependency is an array before mapping
          const mappedDependencyTasks = Array.isArray(tasksForDependency) 
            ? tasksForDependency.map(task => ({ 
                value: task.task_id, 
                label: task.task_name 
              }))
            : []; // Default to empty array if not an array
          setAssignableDependencyTasks(mappedDependencyTasks);
        } catch (error) {
          console.error("Failed to fetch dependency tasks:", error);
          setAssignableDependencyTasks([]); // Set to empty array on error
        } finally {
          setIsLoadingDependencyTasks(false);
        }
      };

      fetchUsers();
      fetchProjectsData();
      fetchDependencyTasksData();
    } else {
      // Reset states when drawer closes if needed
      setAssignableUsers([]);
      setAssignableProjects([]);
      setAssignableDependencyTasks([]);
      // Reset form data and errors when drawer closes
      setFormData(initialFormData);
      setErrors({});
      setIsSubmitting(false); // Ensure submitting state is reset
      // Reset form data is handled by onSuccess or direct onClose
    }
  }, [isOpen]);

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
    
    // Validation
    if (!formData.task_name.trim()) newErrors.task_name = "Task name is required.";
    if (!formData.project_id) newErrors.project_id = "Project is required.";
    // Add other required field validations here, e.g., priority if it's mandatory
    if (!formData.priority) newErrors.priority = "Priority is required.";


    // Validate time format if provided
    if (formData.suggested_estimation_time && !validateTimeFormat(formData.suggested_estimation_time)) {
      newErrors.suggested_estimation_time = "Please enter time in HH:MM format (e.g., 02:30).";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({}); // Clear errors before submitting
    const payload = {
      ...formData,
      due_date: formatDateToPayload(formData.due_date),
      depends_on_task_id: formData.depends_on_task_id || null,
      user_id: formData.user_id ? parseInt(String(formData.user_id), 10) : null, // Ensure user_id is string before parseInt
      project_id: parseInt(formData.project_id, 10),
      assigned_by_user_id: user?.user_id || null, // Add assigned_by_user_id from auth context
    };

    console.log("Submitting payload:", payload);
    setIsSubmitting(true);

    try {
      const newTask = await createTask(payload);
      console.log("Task created successfully:", newTask);
      setFormData(initialFormData);
      onSuccess?.(newTask) ?? onClose();
    } catch (error) {
      console.error("Error creating task:", error);
      setErrors({ api: 
        error.response?.data?.message || 
        error.message || 
        "Failed to create task. Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-40 z-40" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out">
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold text-teal-600">Add Task</h2>
          <button onClick={onClose}>
            <Suspense fallback={<IconFallback />}>
              <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
            </Suspense>
          </button>
        </div>
        {/* Scrollable Content Area */}
        <div className="overflow-y-auto h-[calc(100vh-140px)]"> {/* Adjusted height for header and footer */}
          <form onSubmit={handleSubmit} id="addTaskForm" className="p-5 space-y-4">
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
            {/* Submit button moved to the footer */}
          </form>
        </div>

        {/* Footer with Submit Button */}
        <div className="px-5 py-4 border-t sticky bottom-0 bg-white z-10">
          <Button 
            type="submit" 
            form="addTaskForm" // Link button to the form
            className="w-full" 
            disabled={isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? (
              <>
                <span className="animate-pulse">Submitting...</span>
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </div>
      </div>
    </>
  );
});