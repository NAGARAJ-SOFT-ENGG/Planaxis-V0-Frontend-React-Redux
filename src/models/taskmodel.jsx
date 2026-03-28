/**
 * @typedef {object} Task
 * @property {string|number} task_id - The unique identifier for the task.
 * @property {string|number} project_id - The ID of the project this task belongs to.
 * @property {string|number} [user_id] - The ID of the user assigned to this task.
 * @property {string} task_name - The name of the task.
 * @property {string} description - A detailed description of the task.
 * @property {string} priority - Priority of the task (e.g., "High", "Medium", "Low").
 * @property {string} [suggested_estimation_time] - Estimated time for the task (e.g., "02:30" for HH:MM, or "3 days").
 * @property {string} due_date - The due date for the task (e.g., "YYYY-MM-DD" or "YYYY/MM/DD").
 * @property {string|number} [depends_on_task_id] - The ID of the task this task depends on.
 * @property {string} [status] - Current status of the task (e.g., "Not Started", "In Progress", "Completed").
 */

/**
 * @typedef {object} NewTaskData
 * @property {string|number} [user_id] - The ID of the user to assign the task to.
 * @property {string|number} project_id - The ID of the project for the new task.
 * @property {string} task_name - The name of the new task.
 * @property {string} description - Description for the new task.
 * @property {string} priority - Priority for the new task (e.g., "High", "Medium", "Low").
 * @property {string} [suggested_estimation_time] - Estimated time for the task (e.g., "02:30").
 * @property {string} due_date - Due date for the new task (e.g., "YYYY/MM/DD" or "YYYY-MM-DD").
 * @property {string|number} [depends_on_task_id] - The ID of a task this new task depends upon.
 */