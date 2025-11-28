const CONFIG = {
  PERFORMANCE_THRESHOLDS: {
    MEDIUM: 500,
    HIGH: 1000,
    CRITICAL: 2000
  },

  ERROR_RATE_THRESHOLDS: {
    MEDIUM: 5,
    HIGH: 10,
    CRITICAL: 15
  },

  COSTS: {
    PER_REQUEST: 0.0001,
    PER_MS_EXECUTION: 0.000002,
    MEMORY: {
      SMALL: 0.00001,
      MEDIUM: 0.00005,
      LARGE: 0.0001
    }
  },

  CACHING_CRITERIA: {
    MIN_REQUESTS: 100,
    MIN_GET_PERCENTAGE: 80,
    MAX_ERROR_RATE: 2
  },

  TOP_USERS_LIMIT: 5,

  HTTP_STATUS: {
    isError: (code) => code >= 400
  }
};

module.exports = CONFIG;
