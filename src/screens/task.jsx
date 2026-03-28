import { useState, useEffect, useMemo } from "react";
import {
  Spinner,
  AddTaskDrawer,
  UpdateTaskDrawer,
  TasksTable,
  Layout,
  Input,
  TaskSummaryCards,
  Button,
} from "@components";
import { getTasksByUser, uploadTasksBulk, getProjects } from "@services";
import { FaSearch, FaPlus, FaUpload } from "react-icons/fa";
import { toast } from "react-toastify";
import Select from "react-select";

const Task = () => {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isUpdateDrawerOpen, setIsUpdateDrawerOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState(null);
  const [projectName, setProjectName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null); const [assignableProjects, setAssignableProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);

  const fetchTasks = async () => {  
    setIsLoading(true);
    setError(null);
    try {
      const rawTasks = await getTasksByUser();
      const mappedTasks = rawTasks.map((task) => ({
        task_id: task.task_id,
        task_name: task.task_name,
        description: task.description,
        priority: task.priority,
        suggested_estimation_time: task.suggested_eta,
        due_date: task.due_date,
        is_blocked: task.is_blocked,
        depends_on_task_id: task.depends_on_task_id === 0 ? "" : String(task.depends_on_task_id),
        status: task.task_status,
        project_id: task.project_id,
        project_name: task.project_name,
        project_description: task.project_description,
      }));
      setTasks(mappedTasks);
    } catch (err) {
      setError(err.message || "Failed to fetch tasks.");
      console.error("Error fetching tasks:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (isBulkUploadOpen) {
      const fetchProjectsData = async () => {
        setIsLoadingProjects(true);
        try {
          const projects = await getProjects(); // getProjects should return an array
          const mapped = projects.map(proj => ({
            value: proj.project_name, // use project_name as value
            label: proj.project_name,
          }));
          setAssignableProjects(mapped);
        } catch (err) {
          console.error("Error fetching projects:", err);
          setAssignableProjects([]);
        } finally {
          setIsLoadingProjects(false);
        }
      };

      fetchProjectsData();
    }
  }, [isBulkUploadOpen]);


  const handleTaskAdded = async () => {
    setIsAddDrawerOpen(false);
    await fetchTasks();
  };

  const handleTaskUpdated = async () => {
    setIsUpdateDrawerOpen(false);
    await fetchTasks();
  };

  const handleBulkUpload = async () => {
    if (!projectName.trim() || !bulkFile) {
      toast.info("Please provide both project name and a file.");
      return;
    }

    try {
      await uploadTasksBulk(projectName.trim(), bulkFile);
      setIsBulkUploadOpen(false);
      setBulkFile(null);
      setProjectName("");
      await fetchTasks();
    } catch (err) {
      console.error("Bulk upload failed:", err);
      toast.info(err.message || "Upload failed. Check your file format.");
    }
  };

  const taskCounts = useMemo(() => {
    return {
      completed: tasks.filter((task) => task.status === "Completed").length,
      inProgress: tasks.filter((task) => task.status === "In Progress").length,
      blocked: tasks.filter((task) => task.status === "Blocked").length,
      overdue: tasks.filter((task) => task.status === "overdue").length,
    };
  }, [tasks]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      </Layout>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <Layout>
        <div className="p-4 text-red-500 text-center">
          Error: {error} <Button onClick={fetchTasks}>Retry</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <TaskSummaryCards taskCounts={taskCounts} />

      {/* Top Bar */}
      <div className="mb-4 p-1">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          {/* Search */}
          <div className="relative w-full sm:max-w-sm">
            <Input
              type="text"
              placeholder="Search Tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border rounded-md text-sm"
            />
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={() => setIsAddDrawerOpen(true)} className="py-2 px-3">
              <div className="flex items-center space-x-2">
                <FaPlus />
                <span>Add Task</span>
              </div>
            </Button>
            <Button onClick={() => setIsBulkUploadOpen(true)} className="py-2 px-3">
              <div className="flex items-center space-x-2">
                <FaUpload />
                <span>Bulk Upload</span>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <TasksTable
        tasks={tasks}
        searchTerm={searchTerm}
        onEdit={(task) => {
          setSelectedTask(task);
          setIsUpdateDrawerOpen(true);
        }}
      />

      {/* Drawers */}
      <AddTaskDrawer
        isOpen={isAddDrawerOpen}
        onClose={() => setIsAddDrawerOpen(false)}
        onSuccess={handleTaskAdded}
      />
      <UpdateTaskDrawer
        isOpen={isUpdateDrawerOpen}
        onClose={() => setIsUpdateDrawerOpen(false)}
        task={selectedTask}
        onSuccess={handleTaskUpdated}
      />

      {/* Bulk Upload Modal */}
      {isBulkUploadOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Task - Bulk Upload</h2>

            <Select
              placeholder="Select Project"
              options={assignableProjects}
              isLoading={isLoadingProjects}
              value={assignableProjects.find((opt) => opt.value === projectName)}
              onChange={(selected) => setProjectName(selected?.value || "")}
            />


            {/* Upload icon replacing file input */}
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept=".csv"
                id="bulk-upload"
                onChange={(e) => setBulkFile(e.target.files[0])}
                style={{ display: "none" }}
              />
              <label htmlFor="bulk-upload" className="cursor-pointer flex items-center gap-2 text-teal-600 hover:text-teal-800">
                <FaUpload className="text-xl" />
                <span className="text-md ">
                  {bulkFile ? bulkFile.name : "Upload CSV File"}
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setIsBulkUploadOpen(false)} variant="outline">
                Cancel
              </Button>
              <Button onClick={handleBulkUpload}>Upload</Button>
            </div>
          </div>
        </div>
      )}

    </Layout>
  );
};

export default Task;
