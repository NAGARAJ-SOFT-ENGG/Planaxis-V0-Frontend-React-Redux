/**
 * @typedef {object} Project
 * @property {number} project_id - The unique identifier for the project.
 * @property {string} project_name - The name of the project.
 * @property {string} description - A description of the project.
 * @property {number} client_id - The ID of the client associated with the project.
 * @property {string} [client_name] - The name of the client (if available/mapped).
 * @property {string} start_date - The start date of the project (e.g., "YYYY-MM-DD").
 * @property {string} end_date - The end date of the project (e.g., "YYYY-MM-DD").
 * @property {string} project_status - The current status of the project (e.g., "Active", "Completed").
 * @property {string} priority - The priority of the project.
 * @property {string} [milestone] - Current milestone (if applicable).
 * @property {string} [assigned_to] - Who the project is assigned to (if applicable).
 */

/**
 * @typedef {object} NewProjectData
 * @property {number} client_id - The ID of the client.
 * @property {string} project_name - The name of the project.
 * @property {string} start_date - The start date of the project (e.g., "YYYY-MM-DD").
 * @property {string} end_date - The end date or milestone date of the project (e.g., "YYYY-MM-DD").
 * @property {string} description - A description of the project.
 * @property {string} priority - The priority of the project (e.g., "High", "Medium", "Low").
 * @property {string} project_status - The status of the project (e.g., "Active", "Planning").
 * @property {number} [team_id] - The ID of the team (optional, defaults to 0 in payload example).
 * @property {number} product_manager_id - The user ID of the product manager.
 * @property {number[]} [developer] - An array of user IDs for developers (optional).
 * @property {number} team_lead_id - The user ID of the team lead.
 */

/**
 * @typedef {object} ProjectModel
 * @property {number} project_id - The unique identifier for the project.
 * @property {string} project_name
 * @property {number} client_id
 * @property {string} client_name - (Often included in API responses for display)
 * @property {string} start_date
 * @property {string} end_date
 * @property {string} description
 * @property {string} priority
 * @property {string} project_status
 * @property {number} product_manager_id // Matches NewProjectData's product_manager_id
 * @property {NewProjectData['developer']} [developer]
 * @property {number} team_lead_id // Matches NewProjectData's team_lead_id
 */

/**
 * @typedef {object} UpdateProjectPayload
 * @property {number} project_id - The ID of the project to update.
 * @property {string} project_name - The name of the project.
 * @property {number} client_id - The ID of the client.
 * @property {string} [start_date] - The start date of the project (e.g., "YYYY-MM-DD").
 * @property {string} [end_date] - The end date of the project (e.g., "YYYY-MM-DD").
 * @property {string} [description] - A description of the project.
 * @property {string} project_status - The status of the project (e.g., "Active", "Planning").
 * @property {string} priority - The priority of the project (e.g., "High", "Medium", "Low").
 * @property {number} [team_id] - The ID of the team associated with the project (if team structure is managed separately and only ID is passed).
 * @property {number} [product_manager_id] - The user ID of the product manager.
 * @property {number} [team_lead_id] - The user ID of the team lead.
 * @property {number[]} [developer] - An array of user IDs for developers.
 */


export {}; // Ensures the file is treated as a module.