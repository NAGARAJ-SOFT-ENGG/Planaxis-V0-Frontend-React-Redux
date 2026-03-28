import { memo, useState, useEffect, Suspense, lazy, useCallback } from "react";
import { Input, Button, DatePickerComponent, Spinner } from "@components"; // Added Spinner for consistency, though not used in submit button
import Select from 'react-select';
import { updateProject, getProjectDetails } from '@services/projectservice'; // Import your project update service and getProjectDetails
import { getClients } from '@services/clientservice';
import { getAssociatesList } from '@services/associatesservice';

const LazyXMarkIcon = lazy(() => import("@heroicons/react/24/outline").then(mod => ({ default: mod.XMarkIcon })));
const IconFallback = () => <div className="w-6 h-6" />;

const initialFormData = {
  project_id: null, // Important for identifying the project to update
  project_name: "",
  client_id: "",
  start_date: null,
  end_date: null, // Changed from milestone
  description: "",
  project_status: "", // Will store string value like "Active"
  priority: "", // Will store string value like "High"
  project_manager: "", // Will store project_manager_id (number as string from select)
  team_lead_id: "",    // Will store team_lead_id (number as string from select)
  developers: [],      // Will store array of developer_ids (numbers as strings from multi-select)
};

export const UpdateProjectDrawer = memo(({ isOpen, onClose, project, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false); // For loading project details
  const [currentProjectDetails, setCurrentProjectDetails] = useState(null); // To store fetched detailed project data
  const [fetchDetailsError, setFetchDetailsError] = useState(""); // For errors fetching project details

  const [clientOptions, setClientOptions] = useState([]);
  const [associateOptions, setAssociateOptions] = useState([]);

  // --- Options for Select components ---
  // Matched to AddProjectDrawer and expected payload values
  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "On Hold", label: "On Hold" },
    // { value: "Completed", label: "Completed" }, // Assuming Completed is not an editable status here or handled differently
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
    if (isNaN(date.getTime())) return null; // Handle invalid date
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchOptions = async () => {
      console.log("[UpdateDrawer] fetchOptions: Called because isOpen is true.");
      try {
        console.log("[UpdateDrawer] fetchOptions: Fetching clients...");
        const clientsData = await getClients();
        console.log("[UpdateDrawer] fetchOptions: Raw clientsData:", clientsData);
        setClientOptions(clientsData.map(client => ({ value: client.client_id, label: client.client_name })));
        console.log("[UpdateDrawer] fetchOptions: clientOptions set.");

        console.log("[UpdateDrawer] fetchOptions: Fetching associates...");
        const associatesData = await getAssociatesList();
        console.log("[UpdateDrawer] fetchOptions: Raw associatesData:", associatesData);
        setAssociateOptions(
  associatesData.map(user => ({
    value: String(user.user_id),
    label: user.user_name,
  }))
);
        console.log("[UpdateDrawer] fetchOptions: associateOptions set.");
      } catch (error) {
        console.error("Error fetching dropdown options:", error);
        setErrors(prev => ({ ...prev, api: "Failed to load dropdown options." }));
      }
    };
    if (isOpen) { // Fetch options only when the drawer is open
      fetchOptions();
    }
  }, [isOpen]); // Re-run this effect if isOpen changes

  useEffect(() => {
    const loadProjectDataAndSetForm = async () => {
      if (project?.project_id) {
        console.log(`[UpdateDrawer] loadProjectDataAndSetForm: Fetching details for project ID: ${project.project_id}`);
        setIsLoadingDetails(true);
        setFetchDetailsError("");
        setErrors({});
        // setFormData(initialFormData); // Reset form while loading new details
        setCurrentProjectDetails(null);

        try {
          const detailedProjectData = await getProjectDetails(project.project_id);
          console.log("[UpdateDrawer] Detailed project data fetched:", detailedProjectData);

          if (detailedProjectData) {
            setCurrentProjectDetails(detailedProjectData);
            const newFormData = {
              project_id: detailedProjectData?.project_id || null,
              project_name: detailedProjectData?.project_name || "",
              client_id: detailedProjectData?.client_id ? String(detailedProjectData.client_id) : "",
              start_date: detailedProjectData?.start_date ? new Date(detailedProjectData.start_date) : null,
              end_date: detailedProjectData?.end_date ? new Date(detailedProjectData.end_date) : null,
              description: detailedProjectData?.description || "",
              project_status: detailedProjectData?.project_status || "",
              priority: detailedProjectData?.priority || "",

              // 🔽 From new team_details response
              project_manager: detailedProjectData?.team_details?.project_manager_id
                ? String(detailedProjectData.team_details.project_manager_id)
                : "",

              team_lead_id: detailedProjectData?.team_details?.team_lead_id
                ? String(detailedProjectData.team_details.team_lead_id)
                : "",

              developers: detailedProjectData?.team_details?.developers?.map(dev => String(dev.developer_id)) || [],
            };

            setFormData(newFormData);
          } else {
            console.error("No detailed project data returned for ID:", project.project_id);
            setFetchDetailsError(`Failed to load details for project ID ${project.project_id}.`);
          }
        } catch (err) {
          console.error("Error fetching project details:", err);
          setFetchDetailsError(err.message || "Could not load project details.");
        } finally {
          setIsLoadingDetails(false);
        }
      } else if (isOpen) {
        console.warn("[UpdateDrawer] Drawer open but project_id is missing from project prop.");
        setFormData(initialFormData);
        setCurrentProjectDetails(null);
        setFetchDetailsError("Project information not available to load details.");
        setIsLoadingDetails(false);
      }
    };

    if (isOpen) {
      loadProjectDataAndSetForm();
      setStep(1); // Reset to first step when a new project is loaded or drawer opens
      setErrors({}); // Clear previous errors
    } else {
      setFormData(initialFormData); // Reset form when drawer closes
      setCurrentProjectDetails(null);
      setStep(1);
      setErrors({});
      setFetchDetailsError(""); // Clear fetch error when closing
      setIsLoadingDetails(false); // Ensure loading is false when closed
    }
  }, [isOpen, project?.project_id]); // Re-run if isOpen changes or the project_id from prop changes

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

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.project_name) newErrors.project_name = "Project Name is required.";
    if (!formData.client_id) newErrors.client_id = "Client is required.";
    if (!formData.project_status) newErrors.project_status = " Project Status is required.";
    if (!formData.priority) newErrors.priority = "Priority is required.";
    // Optional: Validate start_date and end_date
    if (formData.start_date && formData.end_date && new Date(formData.start_date) > new Date(formData.end_date)) {
      newErrors.end_date = "End Date cannot be before Start Date.";
    }

    return newErrors;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.project_manager) newErrors.project_manager = "Project Manager is required.";
    return newErrors;
  };

  const nextStep = () => {
    const step1Errors = validateStep1();
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const prevStep = () => {
    setErrors({});
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ensure details are loaded before allowing submission
    if (isLoadingDetails || !currentProjectDetails) {
      setErrors({ api: "Project details are still loading or not available. Please wait." });
      return;
    }

    const step1Errors = validateStep1();
    const step2Errors = validateStep2();
    const allErrors = { ...step1Errors, ...step2Errors };

    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      if (Object.keys(step1Errors).length > 0 && step === 2) {
        setStep(1); // Go back to step 1 if errors are there
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = {
      project_id: formData.project_id,
      project_name: formData.project_name,
      start_date: formatDateForPayload(formData.start_date),
      end_date: formatDateForPayload(formData.end_date),
      description: formData.description,
      client_id: formData.client_id ? parseInt(formData.client_id, 10) : 0,
      priority: formData.priority,
      project_status: formData.project_status,
      team_id: 10000 || null, // Get team_id from fetched details
      product_manager_id: formData.project_manager ? parseInt(formData.project_manager, 10) : 0, // API expects 0 if not present
      team_lead_id: formData.team_lead_id ? parseInt(formData.team_lead_id, 10) : 0,          // API expects 0 if not present
      developer: formData.developers.map(id => parseInt(id, 10)), // API expects an array of numbers
    };
    console.log("Submitting project update payload:", payload);

    try {
      const updatedProjectFromService = await updateProject(payload);
      console.log("Project updated successfully:", updatedProjectFromService);

      // Construct the data for the onSuccess callback using the fetched details and the update response
      const projectDataForCallback = {
        ...currentProjectDetails, // Spread the fetched detailed project data
        ...updatedProjectFromService, // Override with authoritative data from the backend service
      };

      const clientId = projectDataForCallback.client_id;
      const selectedClient = clientOptions.find(opt => String(opt.value) === String(clientId));
      projectDataForCallback.client_name = selectedClient ? selectedClient.label : (projectDataForCallback.client_name || ''); // Use found name, or existing, or empty string

      // If the update service doesn't return full team_details, ensure we use the one from currentProjectDetails
      if (!updatedProjectFromService.team_details && currentProjectDetails.team_details) {
        projectDataForCallback.team_details = currentProjectDetails.team_details;
      }

      onSuccess?.(projectDataForCallback); // Call onSuccess with the augmented and complete project data
      onClose(); // Close drawer
    } catch (error) {
      console.error("Error updating project:", error);
      setErrors({ api: error.response?.data?.message || error.message || "Failed to update project." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-40 z-40" onClick={onClose} />

      <div className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out">
        <div className="flex justify-between items-center px-5 py-4 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold text-teal-600">Update Project</h2>
          <button onClick={onClose}>
            <Suspense fallback={<IconFallback />}>
              <LazyXMarkIcon className="h-6 w-6 text-gray-600" />
            </Suspense>
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto h-[calc(100vh-140px)]">
          {errors.api && <p className="text-sm text-red-500 mb-3">{errors.api}</p>}

          {isLoadingDetails ? (
            <div className="flex justify-center items-center h-full">
              <Spinner />
              <p className="ml-2">Loading project details...</p>
            </div>
          ) : fetchDetailsError ? (
            <div className="text-red-500 text-center p-4">
              <p>Error: {fetchDetailsError}</p>
              <Button onClick={onClose} className="mt-2">Close</Button>
            </div>
          ) : (
            <>
              {step === 1 && (
                <>
                  <h3 className="text-lg font-medium text-gray-700 mb-3">Project Details (Step 1 of 2)</h3>
                  <div>
                    <label htmlFor="project_name" className="block text-sm font-medium text-gray-700 mb-1">
                      Project Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="project_name"
                      name="project_name"
                      placeholder="Enter project name"
                      value={formData.project_name}
                      onChange={handleChange}
                      hasError={!!errors.project_name}
                    />
                    {errors.project_name && <p className="text-xs text-red-500 mt-1">{errors.project_name}</p>}
                  </div>
                  <div>
                    <label htmlFor="client_id" className="block text-sm font-medium text-gray-700 mb-1">
                      Client <span className="text-red-500">*</span>
                    </label>
                    <Select
                      id="client_id"
                      name="client_id"
                      placeholder="Select Client"
                      options={clientOptions}
                      value={(() => {
                        const selected = clientOptions.find(opt => String(opt.value) === String(formData.client_id));
                        // console.log(`[UpdateDrawer] Client Select: formData.client_id="${formData.client_id}", Found option:`, selected);
                        return selected;
                      })()}
                      onChange={handleSelectChange}
                      className={`basic-single ${errors.client_id ? 'select-error' : ''}`}
                      classNamePrefix="select"
                      styles={{ control: (base, state) => ({ ...base, borderColor: errors.client_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.client_id && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.client_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' } }) }}
                    />
                    {errors.client_id && <p className="text-xs text-red-500 ">{errors.client_id}</p>}
                  </div>
                  <div>
                    <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <DatePickerComponent
                      id="start_date"
                      name="start_date"
                      placeholderText="Select start date"
                      selected={formData.start_date}
                      onChange={(date) => handleDateChange(date, "start_date")}
                      hasError={!!errors.start_date}
                    />
                    {errors.start_date && <p className="text-xs text-red-500 mt-1">{errors.start_date}</p>}
                  </div>
                  <div>
                    <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <DatePickerComponent
                      id="end_date"
                      name="end_date"
                      placeholderText="Select end date"
                      selected={formData.end_date}
                      onChange={(date) => handleDateChange(date, "end_date")}
                      hasError={!!errors.end_date}
                    />
                    {errors.end_date && <p className="text-xs text-red-500 mt-1">{errors.end_date}</p>}
                  </div>
                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <Input
                      id="description"
                      name="description"
                      placeholder="Enter project description"
                      value={formData.description}
                      onChange={handleChange}
                      hasError={!!errors.description}
                      isTextarea
                      rows={3}
                    />
                    {errors.description && <p className="text-xs text-red-500 ">{errors.description}</p>}
                  </div>
                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                      Priority <span className="text-red-500">*</span>
                    </label>
                    <Select
                      id="priority"
                      name="priority"
                      placeholder="Select Priority"
                      options={priorityOptions}
                      value={priorityOptions.find(opt => opt.value === formData.priority)}
                      onChange={handleSelectChange}
                      className={`basic-single ${errors.priority ? 'select-error' : ''}`}
                      classNamePrefix="select"
                      styles={{ control: (base, state) => ({ ...base, borderColor: errors.priority ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.priority && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.priority ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' } }) }}
                    />
                    {errors.priority && <p className="text-xs text-red-500 mt-1">{errors.priority}</p>}
                  </div>
                  <div>
                    <label htmlFor=" Project status" className="block text-sm font-medium text-gray-700 mb-1">
                      Status <span className="text-red-500">*</span>
                    </label>
                    <Select
                      id="project_status"
                      name="project_status"
                      placeholder="Select Status"
                      options={statusOptions}
                      value={statusOptions.find(opt => opt.value === formData.project_status)}
                      onChange={handleSelectChange}
                      className={`basic-single ${errors.project_status ? 'select-error' : ''}`}
                      classNamePrefix="select"
                      styles={{ control: (base, state) => ({ ...base, borderColor: errors.project_status ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.project_status && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.project_status ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' } }) }}
                    />
                    {errors.project_status && <p className="text-xs text-red-500 mt-1">{errors.project_status}</p>}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h3 className="text-lg font-medium text-gray-700 mb-3">Assign Team (Step 2 of 2)</h3>
                  <div>
                    <label htmlFor="project_manager" className="block text-sm font-medium text-gray-700 mb-1">
                      Project Manager <span className="text-red-500">*</span>
                    </label>
                    <Select
                      id="project_manager"
                      name="project_manager"
                      placeholder="Select Project Manager"
                      options={associateOptions}
                      value={associateOptions.find(opt => opt.value === formData.project_manager)}
                      onChange={handleSelectChange}
                      className={`basic-single ${errors.project_manager ? 'select-error' : ''}`}
                      classNamePrefix="select"
                      styles={{ control: (base, state) => ({ ...base, borderColor: errors.project_manager ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.project_manager && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.project_manager ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' } }) }}
                    />
                    {errors.project_manager && <p className="text-xs text-red-500 mt-1">{errors.project_manager}</p>}
                  </div>
                  <div>
                    <label htmlFor="team_lead_id" className="block text-sm font-medium text-gray-700 mb-1">Team Lead</label>
                    <Select
                      id="team_lead_id"
                      name="team_lead_id"
                      placeholder="Select Team Lead"
                      options={associateOptions}
                      value={associateOptions.find(opt => opt.value === formData.team_lead_id)}
                      onChange={handleSelectChange}
                      className={`basic-single ${errors.team_lead_id ? 'select-error' : ''}`}
                      classNamePrefix="select"
                      styles={{ control: (base, state) => ({ ...base, borderColor: errors.team_lead_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(209 213 219)', boxShadow: errors.team_lead_id && state.isFocused ? '0 0 0 1px rgb(239 68 68)' : state.isFocused ? '0 0 0 1px rgb(20 184 166)' : base.boxShadow, '&:hover': { borderColor: errors.team_lead_id ? 'rgb(239 68 68)' : state.isFocused ? 'rgb(20 184 166)' : 'rgb(156 163 175)' } }) }}
                    />
                    {errors.team_lead_id && <p className="text-xs text-red-500 mt-1">{errors.team_lead_id}</p>}
                  </div>
                  <div>
                    <label htmlFor="developers" className="block text-sm font-medium text-gray-700 mb-1">Developers</label>
                    <Select
                      id="developers"
                      name="developers"
                      placeholder="Select Developers"
                      isMulti
                      options={associateOptions}
                       value={associateOptions.filter(opt => formData.developers.includes(opt.value))}
                      onChange={handleSelectChange}
                      className={`basic-multi-select ${errors.developers ? 'select-error' : ''}`}
                      classNamePrefix="select"
                    />
                    {errors.developers && <p className="text-xs text-red-500 mt-1">{errors.developers}</p>}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-4 border-t sticky bottom-0 bg-white z-10">
          <div className="flex justify-between">
            {step === 2 && !isLoadingDetails && !fetchDetailsError && (
              <Button onClick={prevStep} className="bg-gray-300 hover:bg-gray-400 text-gray-800">
                Back
              </Button>
            )}
            {step === 1 && !isLoadingDetails && !fetchDetailsError && (
              <Button onClick={nextStep} className="w-full">
                Next
              </Button>
            )}
            {step === 2 && (
              <Button onClick={handleSubmit} type="button" className="bg-teal-600 hover:bg-teal-700" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Project"}
              </Button> // This button should ideally also be disabled if isLoadingDetails or fetchDetailsError
            )}
          </div>
        </div>
      </div>
    </>
  );
});
