const analyze_api_logs = require('../main');
const fs = require('fs');
const path = require('path');

describe('analyze_api_logs - Core Functionality', () => {
  let sampleData;

  beforeAll(() => {
    const dataPath = path.join(__dirname, '..', 'sample_test_data.json');
    sampleData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  });

  test('should process sample data correctly', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(result).toHaveProperty('summary');
    expect(result).toHaveProperty('endpoint_stats');
    expect(result).toHaveProperty('performance_issues');
    expect(result).toHaveProperty('recommendations');
    expect(result).toHaveProperty('hourly_distribution');
    expect(result).toHaveProperty('top_users_by_requests');
  });

  test('should calculate correct summary statistics', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(result.summary.total_requests).toBe(15);
    expect(result.summary.avg_response_time_ms).toBeGreaterThan(0);
    expect(result.summary.error_rate_percentage).toBeGreaterThanOrEqual(0);
    expect(result.summary.time_range.start).toBeTruthy();
    expect(result.summary.time_range.end).toBeTruthy();
  });

  test('should generate endpoint statistics', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(Array.isArray(result.endpoint_stats)).toBe(true);
    expect(result.endpoint_stats.length).toBeGreaterThan(0);
    
    result.endpoint_stats.forEach(stat => {
      expect(stat).toHaveProperty('endpoint');
      expect(stat).toHaveProperty('request_count');
      expect(stat).toHaveProperty('avg_response_time_ms');
      expect(stat).toHaveProperty('slowest_request_ms');
      expect(stat).toHaveProperty('fastest_request_ms');
      expect(stat).toHaveProperty('error_count');
      expect(stat).toHaveProperty('most_common_status');
    });
  });

  test('should detect performance issues', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(Array.isArray(result.performance_issues)).toBe(true);
    
    result.performance_issues.forEach(issue => {
      expect(['slow_endpoint', 'high_error_rate']).toContain(issue.type);
      expect(['low', 'medium', 'high', 'critical']).toContain(issue.severity);
    });
  });

  test('should generate recommendations', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(result.recommendations.length).toBeGreaterThan(0);
    
    result.recommendations.forEach(rec => {
      expect(typeof rec).toBe('string');
      expect(rec.length).toBeGreaterThan(0);
    });
  });

  test('should build hourly distribution', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(typeof result.hourly_distribution).toBe('object');
    
    const totalRequests = Object.values(result.hourly_distribution)
      .reduce((sum, count) => sum + count, 0);
    expect(totalRequests).toBe(sampleData.length);
  });

  test('should identify top users', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(Array.isArray(result.top_users_by_requests)).toBe(true);
    expect(result.top_users_by_requests.length).toBeLessThanOrEqual(5);
    
    result.top_users_by_requests.forEach(user => {
      expect(user).toHaveProperty('user_id');
      expect(user).toHaveProperty('request_count');
      expect(user.request_count).toBeGreaterThan(0);
    });
    
    for (let i = 1; i < result.top_users_by_requests.length; i++) {
      expect(result.top_users_by_requests[i - 1].request_count)
        .toBeGreaterThanOrEqual(result.top_users_by_requests[i].request_count);
    }
  });

  test('should calculate cost analysis', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(result.cost_analysis).toHaveProperty('total_cost_usd');
    expect(result.cost_analysis).toHaveProperty('cost_breakdown');
    expect(result.cost_analysis).toHaveProperty('cost_by_endpoint');
    expect(result.cost_analysis).toHaveProperty('optimization_potential_usd');
    
    expect(result.cost_analysis.total_cost_usd).toBeGreaterThan(0);
    expect(result.cost_analysis.cost_breakdown.request_costs).toBeGreaterThan(0);
    expect(result.cost_analysis.cost_breakdown.execution_costs).toBeGreaterThan(0);
    expect(result.cost_analysis.cost_breakdown.memory_costs).toBeGreaterThan(0);
  });

  test('should analyze caching opportunities', () => {
    const result = analyze_api_logs(sampleData);
    
    expect(Array.isArray(result.caching_opportunities)).toBe(true);
    expect(result.total_potential_savings).toHaveProperty('requests_eliminated');
    expect(result.total_potential_savings).toHaveProperty('cost_savings_usd');
    expect(result.total_potential_savings).toHaveProperty('performance_improvement_ms');
    
    result.caching_opportunities.forEach(opp => {
      expect(opp).toHaveProperty('endpoint');
      expect(opp).toHaveProperty('potential_cache_hit_rate');
      expect(opp).toHaveProperty('current_requests');
      expect(opp).toHaveProperty('potential_requests_saved');
      expect(opp).toHaveProperty('estimated_cost_savings_usd');
      expect(opp).toHaveProperty('recommended_ttl_minutes');
      expect(opp).toHaveProperty('recommendation_confidence');
    });
  });
});
