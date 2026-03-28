
// /**
//  * @typedef {object} UserAuthModel
//  * @property {number} [user_auth_id] - The unique identifier for the user auth record (usually auto-generated).
//  * @property {string} mPin - The user's MPIN (should be hashed on the backend).
//  * @property {boolean} [active_flag] - Indicates if the MPIN is active (defaults to true on backend).
//  * @property {number} user_id - The foreign key linking to the user.
//  * @property {number} [created_by] - The ID of the user who created this record (often same as user_id).
//  * @property {number} [updated_by] - The ID of the user who last updated this record.
//  * @property {Date} [created_at] - The timestamp when the record was created.
//  * @property {Date} [updated_at] - The timestamp when the record was last updated.
//  */