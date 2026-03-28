import { useState, useEffect } from "react";
import { 
  Spinner, 
  AddProjectDrawer, 
  UpdateProjectDrawer, 
  ProjectsTable, 
  Layout, 
  Button, 
  ViewProjectPopup // Import the ViewProjectPopup
} from "@components";
import { getProjects, getProjectDetails } from "@services"; // Import getProjectDetails

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isUpdateDrawerOpen, setIsUpdateDrawerOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for ViewProjectPopup
  const [isViewPopupOpen, setIsViewPopupOpen] = useState(false);
  const [viewingProjectId, setViewingProjectId] = useState(null);
  // Remove states related to fetching details in this component,
  // as ViewProjectPopup will handle its own data fetching.
  // const [detailedProjectData, setDetailedProjectData] = useState(null);
  // const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  // const [fetchDetailsError, setFetchDetailsError] = useState(null);
  const fetchProjectsData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const rawProjects = await getProjects(); // Service returns project_list directly
      // The API provides client_id. To display client_name, you'd typically:
      // 1. Fetch a list of clients separately.
      // 2. Map client_id to client_name here.
      // For now, we'll pass the raw project data, and the table uses client_id.
      setProjects(rawProjects);
    } catch (err) {
      setError(err.message || "Failed to fetch projects.");
      // Toast for error is already handled by apiCall utility
      console.error("Error fetching projects:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectsData();
  }, []);

  // The useEffect for fetching project details is removed from here.
  // ViewProjectPopup will now fetch its own details based on projectId.

  const handleProjectAdded = async (newProjectFromApi) => {
    // Optimistically add to the list for immediate UI update (optional)
    // setProjects((prevProjects) => [newProjectFromApi, ...prevProjects]); 
    setIsAddDrawerOpen(false);
    // Re-fetch the entire list to ensure data consistency
    await fetchProjectsData(); 
  };

  const handleProjectUpdated = async (updatedProjectFromApi) => {
    // Optimistically update the list for immediate UI update (optional)
    // setProjects((prevProjects) =>
    //   prevProjects.map((p) =>
    //     p.project_id === updatedProjectFromApi.project_id ? updatedProjectFromApi : p
    //   )
    // );
    setIsUpdateDrawerOpen(false);
    // Re-fetch the entire list to ensure data consistency
    await fetchProjectsData();
  };

  const handleOpenViewPopup = (projectId) => {
    setViewingProjectId(projectId);
    setIsViewPopupOpen(true);
  };

  const handleCloseViewPopup = () => {
    setIsViewPopupOpen(false);
    setViewingProjectId(null);
    // No need to reset detailedProjectData, isFetchingDetails, fetchDetailsError here
    // as they are no longer managed by this component for the popup.
  };


  if (isLoading) {
    return <Layout><div className="flex justify-center items-center h-screen"><Spinner /></div></Layout>;
  }

  if (error && projects.length === 0) {
    return (
      <Layout>
        <div className="p-4 text-red-500 text-center">
          Error: {error}
          <Button onClick={fetchProjectsData} className="ml-2">Retry</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <ProjectsTable
        projects={projects}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onEdit={(project) => {
          setSelectedProject(project);
          setIsUpdateDrawerOpen(true);
        }}
        onAdd={() => setIsAddDrawerOpen(true)}
        onView={(project) => { // Pass the project summary object
          handleOpenViewPopup(project.project_id);
        }}
      />

      <AddProjectDrawer 
        isOpen={isAddDrawerOpen} 
        onClose={() => setIsAddDrawerOpen(false)}
        onSuccess={handleProjectAdded} />
      <UpdateProjectDrawer 
        isOpen={isUpdateDrawerOpen} 
        onClose={() => setIsUpdateDrawerOpen(false)}
        project={selectedProject} 
        onSuccess={handleProjectUpdated} />
      
      <ViewProjectPopup
        isOpen={isViewPopupOpen}
        onClose={handleCloseViewPopup}
        projectId={viewingProjectId} // Pass projectId instead of fetched data
      />
    </Layout>
  );
};

export default Projects;
