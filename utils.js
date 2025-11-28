const CONFIG = require('./config');

function isValidLog(log) {
  if (!log || typeof log !== 'object') return false;
  
  const requiredFields = [
    'timestamp', 'endpoint', 'method', 'response_time_ms',
    'status_code', 'user_id', 'request_size_bytes', 'response_size_bytes'
  ];
  
  return requiredFields.every(field => log.hasOwnProperty(field));
}

function sanitizeLog(log) {
  return {
    timestamp: log.timestamp,
    endpoint: String(log.endpoint || ''),
    method: String(log.method || '').toUpperCase(),
    response_time_ms: Math.max(0, Number(log.response_time_ms) || 0),
    status_code: Math.max(0, Number(log.status_code) || 0),
    user_id: String(log.user_id || ''),
    request_size_bytes: Math.max(0, Number(log.request_size_bytes) || 0),
    response_size_bytes: Math.max(0, Number(log.response_size_bytes) || 0)
  };
}

function getPerformanceSeverity(responseTime) {
  const { PERFORMANCE_THRESHOLDS } = CONFIG;
  
  if (responseTime > PERFORMANCE_THRESHOLDS.CRITICAL) return 'critical';
  if (responseTime > PERFORMANCE_THRESHOLDS.HIGH) return 'high';
  if (responseTime > PERFORMANCE_THRESHOLDS.MEDIUM) return 'medium';
  return 'low';
}

function getErrorRateSeverity(errorRate) {
  const { ERROR_RATE_THRESHOLDS } = CONFIG;
  
  if (errorRate > ERROR_RATE_THRESHOLDS.CRITICAL) return 'critical';
  if (errorRate > ERROR_RATE_THRESHOLDS.HIGH) return 'high';
  if (errorRate > ERROR_RATE_THRESHOLDS.MEDIUM) return 'medium';
  return 'low';
}

function calculateMemoryCost(sizeBytes) {
  const sizeKB = sizeBytes / 1024;
  const { MEMORY } = CONFIG.COSTS;
  
  if (sizeKB <= 1) return MEMORY.SMALL;
  if (sizeKB <= 10) return MEMORY.MEDIUM;
  return MEMORY.LARGE;
}

function roundTo(num, decimals = 2) {
  return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

function getHourFromTimestamp(timestamp) {
  try {
    const date = new Date(timestamp);
    return `${String(date.getUTCHours()).padStart(2, '0')}:00`;
  } catch (error) {
    return '00:00';
  }
}

function isErrorStatus(statusCode) {
  return CONFIG.HTTP_STATUS.isError(statusCode);
}

module.exports = {
  isValidLog,
  sanitizeLog,
  getPerformanceSeverity,
  getErrorRateSeverity,
  calculateMemoryCost,
  roundTo,
  getHourFromTimestamp,
  isErrorStatus
};
