import { memo, useState, Suspense, lazy, useEffect } from "react";
import { Input, Button, DatePickerComponent, Spinner } from "@components"; // Added Spinner
import Select from 'react-select';
import { getClients } from '@services/clientservice';
import { getAssociatesList } from '@services/associatesservice';
import { createProject } from '@services/projectservice'; // Import createProject service

const LazyXMarkIcon = lazy(() => import("@heroicons/react/24/outline").then(mod => ({ default: mod.XMarkIcon })));
const IconFallback = () => <div className="w-6 h-6" />;

const initialFormData = {
  project_name: "",
  client_id: "", // Changed from client_name to store ID
  start_date: null,
  end_date: null, // Changed from milestone to end_date to match payload
  description: "",
  status: "",
  priority: "", // Reverted to no default, to match "before one" style

  // Step 2 fields
  product_manager: "",
  team_lead_id: "",
  developers: [],
  // team_id is not in form, will be defaulted in service or backend
};

export const AddProjectDrawer = memo(({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({}); // Changed from formError string to an errors object
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [clientOptions, setClientOptions] = useState([]);
  const [associateOptions, setAssociateOptions] = useState([]);
  // --- Options for Select components (hardcoded for now) ---
  const statusOptions = [ // Matched to example payload
    { value: "Active", label: "Active" },
    { value: "On Hold", label: "On Hold" },
    // { value: "Completed", label: "Completed" },
    { value: "Planning", label: "Planning" },
  ];

  const priorityOptions = [
    { value: "High", label: "High" },
    { value: "Medium", label: "Medium" },
    { value: "Low", label: "Low" },
  ];

  // Helper to format date to YYYY-MM-DD for the payload
  const formatDateForPayload = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const clientsData = await getClients();
        setClientOptions(clientsData.map(client => ({ value: client.client_id, label: client.client_name })));

        const associatesData = await getAssociatesList();
        setAssociateOptions(associatesData.map(associate => ({ value: associate.user_id, label: associate.user_name })));
      } catch (error) {
        console.error("Error fetching dropdown options:", error);
        // You might want to set an error state or display a message to the user
      }
    };

    fetchOptions();
  }, []);

  useEffect(() => {
    // Reset form and step when the drawer is closed externally
    if (!isOpen) {
      setFormData(initialFormData);
      setStep(1);
      setErrors({});
    }
  }, [isOpen]);

  const getAssociateLabel = (value) => associateOptions.find(opt => opt.value === value)?.label || value;



  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) { // Clear general API error if user starts typing
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const handleSelectChange = (selectedOption, actionMeta) => {
    const { name } = actionMeta;
    setFormData((prev) => ({
      ...prev,
      [name]: selectedOption ? (Array.isArray(selectedOption) ? selectedOption.map(opt => opt.value) : selectedOption.value) : (Array.isArray(prev[name]) ? [] : "")
    }));
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) { // Clear general API error
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const handleDateChange = (date, name) => {
    setFormData(prev => ({ ...prev, [name]: date }));
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
    }
    if (errors.api) { // Clear general API error
      setErrors(prevErrors => ({ ...prevErrors, api: null }));
    }
  };

  const nextStep = () => {
    const newErrors = {};
    // Validate Step 1 fields
    if (!formData.project_name) newErrors.project_name = "Project Name is required.";
    if (!formData.client_id) newErrors.client_id = "Client is required.";
    if (!formData.status) newErrors.status = "Status is required.";
    if (!formData.priority) newErrors.priority = "Priority is required.";


    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const prevStep = () => {
    setErrors({}); // Clear errors when going back
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    // Validate Step 1 fields again (in case user navigated back and forth or for direct submission attempt)
    if (!formData.project_name) newErrors.project_name = "Project Name is required.";
    if (!formData.client_id) newErrors.client_id = "Client is required.";
    if (!formData.status) newErrors.status = "Status is required.";
    if (!formData.priority) newErrors.priority = "Priority is required.";

    // Validate Step 2 fields
    if (!formData.product_manager) newErrors.product_manager = "Product Manager is required.";
    // Add more validation for team_leads and developers if they are mandatory

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // If errors are in step 1, and current step is 2, navigate back to step 1
      if ((newErrors.project_name || newErrors.client_id || newErrors.status || newErrors.priority) && step === 2) {
        setStep(1);
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = {
      client_id: parseInt(formData.client_id, 10), // Ensure it's a number
      project_name: formData.project_name,
      start_date: formatDateForPayload(formData.start_date),
      end_date: formatDateForPayload(formData.end_date), // Use end_date from form
      description: formData.description,
      priority: formData.priority,
      project_status: formData.status, // formData.status holds the string value like "Active"
      // team_id will be defaulted by the createProject service if not present
      product_manager_id: formData.product_manager ? parseInt(formData.product_manager, 10) : 0, // Use product_manager_id and handle empty
      team_lead_id: formData.team_lead_id ? parseInt(formData.team_lead_id, 10) : 0, // Ensure it's a number, default to 0 if empty
      developer: formData.developers.map(id => parseInt(id, 10)), // Ensure IDs are numbers
      // team_leads are not in the example payload, but if you add them to form, include here
      // team_leads: formData.team_leads.map(id => parseInt(id, 10)), 
    };    
    console.log("Submitting project payload:", payload);

    try {
      const newProject = await createProject(payload);
      console.log("Project created successfully:", newProject);
      setFormData(initialFormData);
      setStep(1);
      onSuccess?.(newProject); // Call onSuccess with the new project data
      onClose();
    } catch (error) {
      console.error("Error creating project:", error);
      setErrors({
        api:
          error.response?.data?.message ||
          error.message ||
          "Failed to create project. Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-40 z-40" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out">
        <div className="flex justify-between items-center px-5 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold text-teal-600">Add Project</h2>
          <button onClick={onClose}>
            <Suspense fallback={<IconFallback />}>
              <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
            </Suspense>
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto h-[calc(100vh-140px)]"> {/* Adjust height for footer */}
          {/* Display general API error if present and not field-specific */}
          {errors.api && <p className="text-sm text-red-500 mb-3">{errors.api}</p>}

          {step === 1 && (
            <>
              <h3 className="text-lg font-medium text-gray-700 mb-3">Project Details (Step 1 of 2)</h3>
              <Input
                name="project_name"
                placeholder="Project Name*"
                value={formData.project_name}
                onChange={handleChange}
                hasError={!!errors.project_name}
              />
              {errors.project_name && <p className="text-xs text-red-500 mt-1">{errors.project_name}</p>}

              <Select
                name="client_id"
                placeholder="Select Client*"
                options={clientOptions}
                value={clientOptions.find(opt => opt.value === formData.client_id)}
                onChange={handleSelectChange}
                className={`basic-single ${errors.client_id ? 'select-error' : ''}`}
                classNamePrefix="select"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    borderColor: errors.client_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)',
                    boxShadow: errors.client_id && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : baseStyles.boxShadow,
                    '&:hover': {
                      borderColor: errors.client_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)',
                    },
                  }),
                }}
              />
              {errors.client_id && <p className="text-xs text-red-500 ">{errors.client_id}</p>}

              <DatePickerComponent
                name="start_date"
                placeholderText="Start Date"
                selected={formData.start_date}
                onChange={(date) => handleDateChange(date, "start_date")}
                hasError={!!errors.start_date} // Pass hasError prop
              />
              {errors.start_date && <p className="text-xs text-red-500 mt-1">{errors.start_date}</p>}

              <DatePickerComponent
                name="end_date" // Changed from milestone
                placeholderText="End Date / Milestone"
                selected={formData.end_date} // Changed from milestone
                onChange={(date) => handleDateChange(date, "end_date")} // Changed from milestone
                hasError={!!errors.end_date} // Pass hasError prop
              />
              {errors.end_date && <p className="text-xs text-red-500 mt-1">{errors.end_date}</p>}

              <Input
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                hasError={!!errors.description}
              />
              {errors.description && <p className="text-xs text-red-500 ">{errors.description}</p>}

              <Select
                name="priority"
                placeholder="Select Priority*"
                options={priorityOptions}
                value={priorityOptions.find(opt => opt.value === formData.priority)}
                onChange={handleSelectChange}
                className={`basic-single ${errors.priority ? 'select-error' : ''}`}
                classNamePrefix="select"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    borderColor: errors.priority ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)',
                    boxShadow: errors.priority && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : baseStyles.boxShadow,
                    '&:hover': {
                      borderColor: errors.priority ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)',
                    },
                  }),
                }}
              />
              {errors.priority && <p className="text-xs text-red-500 mt-1">{errors.priority}</p>}
              <Select
                name="status"
                placeholder="Select Status*"
                options={statusOptions}
                value={statusOptions.find(opt => opt.value === formData.status)}
                onChange={handleSelectChange}
                className={`basic-single ${errors.status ? 'select-error' : ''}`}
                classNamePrefix="select"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    borderColor: errors.status ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)',
                    boxShadow: errors.status && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : baseStyles.boxShadow,
                    '&:hover': {
                      borderColor: errors.status ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)',
                    },
                  }),
                }}
              />
              {errors.status && <p className="text-xs text-red-500 mt-1">{errors.status}</p>}
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="text-lg font-medium text-gray-700 mb-3">Assign Team (Step 2 of 2)</h3>
              <Select
                name="product_manager"
                placeholder="Product Manager*"
                options={associateOptions}
                value={associateOptions.find(opt => opt.value === formData.product_manager)}
                onChange={handleSelectChange}
                className={`basic-single ${errors.product_manager ? 'select-error' : ''}`}
                classNamePrefix="select"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    borderColor: errors.product_manager ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)',
                    boxShadow: errors.product_manager && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : baseStyles.boxShadow,
                    '&:hover': {
                      borderColor: errors.product_manager ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)',
                    },
                  }),
                }}
              />
              {errors.product_manager && <p className="text-xs text-red-500 mt-1">{errors.product_manager}</p>}
              <Select
                name="team_lead_id" // Changed name to team_lead_id
                placeholder="Team Leads"
                // isMulti removed as it's a single select now
                options={associateOptions}
                value={associateOptions.find(opt => opt.value === formData.team_lead_id)} // Adjusted for single select
                onChange={handleSelectChange} // Use handleSelectChange for react-select
                className="basic-multi-select"
                classNamePrefix="select"

              />
              {/* {errors.team_leads && <p className="text-xs text-red-500 mt-1">{errors.team_leads}</p>} */}
              <Select
                name="developers"
                placeholder="Developers"
                isMulti
                options={associateOptions}
                value={associateOptions.filter(opt => formData.developers.includes(opt.value))}
                onChange={handleSelectChange}
                className="basic-multi-select"
                classNamePrefix="select"
              // TODO: Add error styling for multi-select if needed
              />
              {/* {errors.developers && <p className="text-xs text-red-500 mt-1">{errors.developers}</p>} */}
            </>
          )}
        </div>

        {/* Footer with navigation buttons */}
        <div className="px-5 py-4 border-t sticky bottom-0 bg-white z-10">
          <div className="flex justify-between">
            {step === 2 && (
              <Button onClick={prevStep} className="bg-gray-300 hover:bg-gray-400 text-gray-800">
                Back
              </Button>
            )}
            {step === 1 && (
              <Button onClick={nextStep} className="w-full">
                Next
              </Button>
            )}
            {step === 2 && (
              <Button onClick={handleSubmit} type="button" className="bg-teal-600 hover:bg-teal-700" disabled={isSubmitting}>
                {isSubmitting ? (
                  <> Submitting...</>
                ) : (
                  "Submit Project"
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
});
