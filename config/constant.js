const ERROR_CODES = {
    SUCCESS: 'SUCCESS',
    FAILED: 'FAILED',
    AUTH_FAILED: 'AUTH_FAILED',
    NOT_FOUND: 'NOT_FOUND',
    NOT_ALLOWED: 'NOT_ALLOWED',
    ALREADY_PRESENT: 'ALREADY_PRESENT',
    INVALID_PARAMS: 'INVALID_PARAMS',
    INVALID_CREDENTIAL: 'INVALID_CREDENTIAL',
    PERMISSION_DENIED: 'PERMISSION_DENIED',
    RESET_PASSWORD: 'RESET_PASSWORD',
    BAD_REQUEST: 'BAD_REQUEST',
    ALREADY_SUBJECT_PRESENT: "ALREADY_SUBJECT_PRESENT",
    PROCESSING: 'PROCESSING'  // For async operations still in progress
};
const MESSAGES = {
    PERMISSION_DENIED: 'Permission Denied! You do not have the necessary rights to perform this operation',
    SOMETHING_WENT_WRONG: 'We encountered an issue while processing your request. Please check your internet connection and try again. If the problem persists, contact support.'
}
const USER_DEFAULT_ATTR = ['id', 'name', 'email', 'phone', 'roleId', 'isSuperAdmin', 'isActive'];
const EVALUATION_LENGTH = 16
module.exports = {
    ERROR_CODES,
    USER_DEFAULT_ATTR,
    MESSAGES,
    EVALUATION_LENGTH
}