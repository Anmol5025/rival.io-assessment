const CONFIG = require('./config');
const {
  isValidLog,
  sanitizeLog,
  getPerformanceSeverity,
  getErrorRateSeverity,
  calculateMemoryCost,
  roundTo,
  getHourFromTimestamp,
  isErrorStatus
} = require('./utils');

function analyze_api_logs(logs) {
  if (!Array.isArray(logs)) {
    throw new Error('Input must be an array of log entries');
  }

  if (logs.length === 0) {
    return getEmptyReport();
  }

  // Filter and sanitize logs
  const validLogs = logs
    .filter(log => isValidLog(log))
    .map(log => sanitizeLog(log));

  if (validLogs.length === 0) {
    return getEmptyReport();
  }

  const summary = buildSummary(validLogs);
  const endpointStats = buildEndpointStats(validLogs);
  const performanceIssues = detectPerformanceIssues(endpointStats);
  const recommendations = generateRecommendations(endpointStats, validLogs);
  const hourlyDistribution = buildHourlyDistribution(validLogs);
  const topUsers = getTopUsers(validLogs);
  const costAnalysis = calculateCostAnalysis(validLogs, endpointStats);
  const cachingOpportunities = analyzeCachingOpportunities(validLogs, endpointStats);

  return {
    summary,
    endpoint_stats: endpointStats,
    performance_issues: performanceIssues,
    recommendations,
    hourly_distribution: hourlyDistribution,
    top_users_by_requests: topUsers,
    cost_analysis: costAnalysis,
    caching_opportunities: cachingOpportunities.opportunities,
    total_potential_savings: cachingOpportunities.totalSavings
  };
}

function getEmptyReport() {
  return {
    summary: {
      total_requests: 0,
      time_range: { start: null, end: null },
      avg_response_time_ms: 0,
      error_rate_percentage: 0
    },
    endpoint_stats: [],
    performance_issues: [],
    recommendations: [],
    hourly_distribution: {},
    top_users_by_requests: [],
    cost_analysis: {
      total_cost_usd: 0,
      cost_breakdown: { request_costs: 0, execution_costs: 0, memory_costs: 0 },
      cost_by_endpoint: [],
      optimization_potential_usd: 0
    },
    caching_opportunities: [],
    total_potential_savings: {
      requests_eliminated: 0,
      cost_savings_usd: 0,
      performance_improvement_ms: 0
    }
  };
}

function buildSummary(logs) {
  const timestamps = logs.map(log => log.timestamp).sort();
  const totalResponseTime = logs.reduce((sum, log) => sum + log.response_time_ms, 0);
  const errorCount = logs.filter(log => isErrorStatus(log.status_code)).length;

  return {
    total_requests: logs.length,
    time_range: {
      start: timestamps[0],
      end: timestamps[timestamps.length - 1]
    },
    avg_response_time_ms: roundTo(totalResponseTime / logs.length),
    error_rate_percentage: roundTo((errorCount / logs.length) * 100)
  };
}

function buildEndpointStats(logs) {
  const endpointMap = new Map();

  logs.forEach(log => {
    if (!endpointMap.has(log.endpoint)) {
      endpointMap.set(log.endpoint, []);
    }
    endpointMap.get(log.endpoint).push(log);
  });

  const stats = [];
  
  endpointMap.forEach((endpointLogs, endpoint) => {
    const responseTimes = endpointLogs.map(log => log.response_time_ms);
    const statusCodes = endpointLogs.map(log => log.status_code);
    const errorCount = endpointLogs.filter(log => isErrorStatus(log.status_code)).length;
    
    const statusFreq = {};
    statusCodes.forEach(code => {
      statusFreq[code] = (statusFreq[code] || 0) + 1;
    });
    const mostCommonStatus = Number(
      Object.keys(statusFreq).reduce((a, b) => 
        statusFreq[a] > statusFreq[b] ? a : b
      )
    );

    stats.push({
      endpoint,
      request_count: endpointLogs.length,
      avg_response_time_ms: roundTo(
        responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      ),
      slowest_request_ms: Math.max(...responseTimes),
      fastest_request_ms: Math.min(...responseTimes),
      error_count: errorCount,
      most_common_status: mostCommonStatus,
      logs: endpointLogs
    });
  });

  return stats.sort((a, b) => b.request_count - a.request_count);
}

function detectPerformanceIssues(endpointStats) {
  const issues = [];

  endpointStats.forEach(stat => {
    const perfSeverity = getPerformanceSeverity(stat.avg_response_time_ms);
    if (perfSeverity !== 'low') {
      issues.push({
        type: 'slow_endpoint',
        endpoint: stat.endpoint,
        avg_response_time_ms: stat.avg_response_time_ms,
        threshold_ms: CONFIG.PERFORMANCE_THRESHOLDS.MEDIUM,
        severity: perfSeverity
      });
    }

    const errorRate = (stat.error_count / stat.request_count) * 100;
    const errorSeverity = getErrorRateSeverity(errorRate);
    if (errorSeverity !== 'low') {
      issues.push({
        type: 'high_error_rate',
        endpoint: stat.endpoint,
        error_rate_percentage: roundTo(errorRate),
        severity: errorSeverity
      });
    }
  });

  return issues.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

function generateRecommendations(endpointStats, logs) {
  const recommendations = [];

  endpointStats.forEach(stat => {
    const errorRate = (stat.error_count / stat.request_count) * 100;
    const getMethods = stat.logs.filter(log => log.method === 'GET').length;
    const getPercentage = (getMethods / stat.request_count) * 100;
    
    if (stat.request_count >= 50 && getPercentage > 70 && errorRate < 5) {
      recommendations.push(
        `Consider caching for ${stat.endpoint} (${stat.request_count} requests, ${Math.round(getPercentage)}% cache-hit potential)`
      );
    }

    if (stat.avg_response_time_ms > CONFIG.PERFORMANCE_THRESHOLDS.MEDIUM) {
      recommendations.push(
        `Investigate ${stat.endpoint} performance (avg ${stat.avg_response_time_ms}ms exceeds ${CONFIG.PERFORMANCE_THRESHOLDS.MEDIUM}ms threshold)`
      );
    }

    if (errorRate > CONFIG.ERROR_RATE_THRESHOLDS.MEDIUM) {
      recommendations.push(
        `Alert: ${stat.endpoint} has ${roundTo(errorRate)}% error rate`
      );
    }
  });

  return recommendations;
}

function buildHourlyDistribution(logs) {
  const distribution = {};

  logs.forEach(log => {
    const hour = getHourFromTimestamp(log.timestamp);
    distribution[hour] = (distribution[hour] || 0) + 1;
  });

  return distribution;
}

function getTopUsers(logs) {
  const userCounts = {};

  logs.forEach(log => {
    userCounts[log.user_id] = (userCounts[log.user_id] || 0) + 1;
  });

  return Object.entries(userCounts)
    .map(([user_id, request_count]) => ({ user_id, request_count }))
    .sort((a, b) => b.request_count - a.request_count)
    .slice(0, CONFIG.TOP_USERS_LIMIT);
}

function calculateCostAnalysis(logs, endpointStats) {
  let requestCosts = 0;
  let executionCosts = 0;
  let memoryCosts = 0;

  logs.forEach(log => {
    requestCosts += CONFIG.COSTS.PER_REQUEST;
    executionCosts += log.response_time_ms * CONFIG.COSTS.PER_MS_EXECUTION;
    memoryCosts += calculateMemoryCost(log.response_size_bytes);
  });

  const costByEndpoint = endpointStats.map(stat => {
    let endpointCost = 0;
    
    stat.logs.forEach(log => {
      endpointCost += CONFIG.COSTS.PER_REQUEST;
      endpointCost += log.response_time_ms * CONFIG.COSTS.PER_MS_EXECUTION;
      endpointCost += calculateMemoryCost(log.response_size_bytes);
    });

    return {
      endpoint: stat.endpoint,
      total_cost: roundTo(endpointCost, 4),
      cost_per_request: roundTo(endpointCost / stat.request_count, 6)
    };
  }).sort((a, b) => b.total_cost - a.total_cost);

  const cacheableEndpoints = endpointStats.filter(stat => {
    const getMethods = stat.logs.filter(log => log.method === 'GET').length;
    const getPercentage = (getMethods / stat.request_count) * 100;
    return getPercentage > 70;
  });

  const optimizationPotential = cacheableEndpoints.reduce((sum, stat) => {
    const endpointCost = costByEndpoint.find(c => c.endpoint === stat.endpoint)?.total_cost || 0;
    return sum + (endpointCost * 0.3);
  }, 0);

  return {
    total_cost_usd: roundTo(requestCosts + executionCosts + memoryCosts, 4),
    cost_breakdown: {
      request_costs: roundTo(requestCosts, 4),
      execution_costs: roundTo(executionCosts, 4),
      memory_costs: roundTo(memoryCosts, 4)
    },
    cost_by_endpoint: costByEndpoint,
    optimization_potential_usd: roundTo(optimizationPotential, 4)
  };
}

function analyzeCachingOpportunities(logs, endpointStats) {
  const opportunities = [];
  let totalRequestsSaved = 0;
  let totalCostSavings = 0;
  let totalPerfImprovement = 0;

  endpointStats.forEach(stat => {
    const getMethods = stat.logs.filter(log => log.method === 'GET').length;
    const getPercentage = (getMethods / stat.request_count) * 100;
    const errorRate = (stat.error_count / stat.request_count) * 100;

    if (
      stat.request_count >= CONFIG.CACHING_CRITERIA.MIN_REQUESTS &&
      getPercentage >= CONFIG.CACHING_CRITERIA.MIN_GET_PERCENTAGE &&
      errorRate <= CONFIG.CACHING_CRITERIA.MAX_ERROR_RATE
    ) {
      const cacheHitRate = Math.min(95, getPercentage);
      const requestsSaved = Math.floor(stat.request_count * (cacheHitRate / 100));
      
      const avgCostPerRequest = (
        CONFIG.COSTS.PER_REQUEST +
        stat.avg_response_time_ms * CONFIG.COSTS.PER_MS_EXECUTION +
        calculateMemoryCost(stat.logs[0]?.response_size_bytes || 0)
      );
      const costSavings = requestsSaved * avgCostPerRequest;
      const perfImprovement = requestsSaved * stat.avg_response_time_ms;

      let confidence = 'medium';
      if (getPercentage > 90 && errorRate < 1) confidence = 'high';
      if (getPercentage < 85 || errorRate > 1) confidence = 'medium';

      opportunities.push({
        endpoint: stat.endpoint,
        potential_cache_hit_rate: Math.round(cacheHitRate),
        current_requests: stat.request_count,
        potential_requests_saved: requestsSaved,
        estimated_cost_savings_usd: roundTo(costSavings, 4),
        recommended_ttl_minutes: stat.avg_response_time_ms > 1000 ? 30 : 15,
        recommendation_confidence: confidence
      });

      totalRequestsSaved += requestsSaved;
      totalCostSavings += costSavings;
      totalPerfImprovement += perfImprovement;
    }
  });

  return {
    opportunities: opportunities.sort((a, b) => 
      b.estimated_cost_savings_usd - a.estimated_cost_savings_usd
    ),
    totalSavings: {
      requests_eliminated: totalRequestsSaved,
      cost_savings_usd: roundTo(totalCostSavings, 4),
      performance_improvement_ms: Math.round(totalPerfImprovement)
    }
  };
}

module.exports = analyze_api_logs;
