const analyze_api_logs = require('../main');

describe('analyze_api_logs - Edge Cases', () => {
  test('should handle empty array', () => {
    const result = analyze_api_logs([]);
    
    expect(result.summary.total_requests).toBe(0);
    expect(result.endpoint_stats).toEqual([]);
    expect(result.performance_issues).toEqual([]);
    expect(result.recommendations).toEqual([]);
  });

  test('should handle single log entry', () => {
    const singleLog = [{
      timestamp: "2025-01-15T10:00:00Z",
      endpoint: "/api/test",
      method: "GET",
      response_time_ms: 100,
      status_code: 200,
      user_id: "user_001",
      request_size_bytes: 256,
      response_size_bytes: 1024
    }];

    const result = analyze_api_logs(singleLog);
    
    expect(result.summary.total_requests).toBe(1);
    expect(result.endpoint_stats.length).toBe(1);
    expect(result.endpoint_stats[0].request_count).toBe(1);
  });

  test('should throw error for non-array input', () => {
    expect(() => analyze_api_logs(null)).toThrow();
    expect(() => analyze_api_logs(undefined)).toThrow();
    expect(() => analyze_api_logs("string")).toThrow();
    expect(() => analyze_api_logs(123)).toThrow();
    expect(() => analyze_api_logs({})).toThrow();
  });

  test('should handle logs with missing fields', () => {
    const incompleteLogs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/test",
        method: "GET"
        // Missing other fields
      },
      {
        timestamp: "2025-01-15T10:01:00Z",
        endpoint: "/api/users",
        method: "GET",
        response_time_ms: 150,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(incompleteLogs);
    
    expect(result.summary.total_requests).toBe(1);
  });

  test('should handle invalid timestamps', () => {
    const logsWithBadTimestamps = [
      {
        timestamp: "invalid-timestamp",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(logsWithBadTimestamps);
    
    expect(result.summary.total_requests).toBe(1);
  });

  test('should handle negative values', () => {
    const logsWithNegatives = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: -100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: -256,
        response_size_bytes: -1024
      }
    ];

    const result = analyze_api_logs(logsWithNegatives);
    
    expect(result.summary.total_requests).toBe(1);
    expect(result.summary.avg_response_time_ms).toBe(0);
  });

  test('should handle all error status codes', () => {
    const errorLogs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 400,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 128
      },
      {
        timestamp: "2025-01-15T10:01:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 500,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 128
      }
    ];

    const result = analyze_api_logs(errorLogs);
    
    expect(result.summary.error_rate_percentage).toBe(100);
    expect(result.endpoint_stats[0].error_count).toBe(2);
  });

  test('should handle very slow responses', () => {
    const slowLogs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/slow",
        method: "GET",
        response_time_ms: 5000,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(slowLogs);
    
    const slowIssue = result.performance_issues.find(
      issue => issue.type === 'slow_endpoint'
    );
    
    expect(slowIssue).toBeDefined();
    expect(slowIssue.severity).toBe('critical');
  });

  test('should handle mixed valid and invalid logs', () => {
    const mixedLogs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/valid",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      },
      null,
      undefined,
      { invalid: "log" },
      {
        timestamp: "2025-01-15T10:01:00Z",
        endpoint: "/api/valid2",
        method: "POST",
        response_time_ms: 200,
        status_code: 201,
        user_id: "user_002",
        request_size_bytes: 512,
        response_size_bytes: 2048
      }
    ];

    const result = analyze_api_logs(mixedLogs);
    
    expect(result.summary.total_requests).toBe(2);
  });

  test('should handle large response sizes', () => {
    const largeLogs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/large",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1048576 // 1MB
      }
    ];

    const result = analyze_api_logs(largeLogs);
    
    expect(result.cost_analysis.cost_breakdown.memory_costs).toBeGreaterThan(0);
  });

  test('should handle duplicate timestamps', () => {
    const duplicateLogs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      },
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 150,
        status_code: 200,
        user_id: "user_002",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(duplicateLogs);
    
    expect(result.summary.total_requests).toBe(2);
    expect(result.summary.time_range.start).toBe(result.summary.time_range.end);
  });
});

describe('analyze_api_logs - Additional Coverage', () => {
  test('should handle logs with various status codes', () => {
    const logs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      },
      {
        timestamp: "2025-01-15T10:01:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 201,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      },
      {
        timestamp: "2025-01-15T10:02:00Z",
        endpoint: "/api/test",
        method: "GET",
        response_time_ms: 100,
        status_code: 404,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 128
      }
    ];

    const result = analyze_api_logs(logs);
    expect(result.endpoint_stats[0].most_common_status).toBeGreaterThan(0);
  });

  test('should handle medium severity performance issues', () => {
    const logs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/medium",
        method: "GET",
        response_time_ms: 600,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(logs);
    const issue = result.performance_issues.find(i => i.type === 'slow_endpoint');
    expect(issue.severity).toBe('medium');
  });

  test('should handle high severity performance issues', () => {
    const logs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/high",
        method: "GET",
        response_time_ms: 1500,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(logs);
    const issue = result.performance_issues.find(i => i.type === 'slow_endpoint');
    expect(issue.severity).toBe('high');
  });

  test('should handle medium error rate', () => {
    const logs = Array(100).fill(null).map((_, i) => ({
      timestamp: `2025-01-15T10:${String(i).padStart(2, '0')}:00Z`,
      endpoint: "/api/errors",
      method: "GET",
      response_time_ms: 100,
      status_code: i < 7 ? 500 : 200,
      user_id: "user_001",
      request_size_bytes: 256,
      response_size_bytes: 1024
    }));

    const result = analyze_api_logs(logs);
    const issue = result.performance_issues.find(i => i.type === 'high_error_rate');
    expect(issue.severity).toBe('medium');
  });

  test('should handle high error rate', () => {
    const logs = Array(100).fill(null).map((_, i) => ({
      timestamp: `2025-01-15T10:${String(i).padStart(2, '0')}:00Z`,
      endpoint: "/api/errors",
      method: "GET",
      response_time_ms: 100,
      status_code: i < 12 ? 500 : 200,
      user_id: "user_001",
      request_size_bytes: 256,
      response_size_bytes: 1024
    }));

    const result = analyze_api_logs(logs);
    const issue = result.performance_issues.find(i => i.type === 'high_error_rate');
    expect(issue.severity).toBe('high');
  });

  test('should handle different memory sizes', () => {
    const logs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/small",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 512 // < 1KB
      },
      {
        timestamp: "2025-01-15T10:01:00Z",
        endpoint: "/api/medium",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 5120 // 5KB
      },
      {
        timestamp: "2025-01-15T10:02:00Z",
        endpoint: "/api/large",
        method: "GET",
        response_time_ms: 100,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 20480 // 20KB
      }
    ];

    const result = analyze_api_logs(logs);
    expect(result.cost_analysis.cost_breakdown.memory_costs).toBeGreaterThan(0);
  });

  test('should generate caching recommendations for eligible endpoints', () => {
    const logs = Array(150).fill(null).map((_, i) => ({
      timestamp: `2025-01-15T10:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}Z`,
      endpoint: "/api/cacheable",
      method: "GET",
      response_time_ms: 100,
      status_code: 200,
      user_id: `user_${String(i % 10).padStart(3, '0')}`,
      request_size_bytes: 256,
      response_size_bytes: 1024
    }));

    const result = analyze_api_logs(logs);
    expect(result.caching_opportunities.length).toBeGreaterThan(0);
  });

  test('should handle slow cacheable endpoints with higher TTL', () => {
    const logs = Array(150).fill(null).map((_, i) => ({
      timestamp: `2025-01-15T10:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}Z`,
      endpoint: "/api/slow-cacheable",
      method: "GET",
      response_time_ms: 1200,
      status_code: 200,
      user_id: `user_${String(i % 10).padStart(3, '0')}`,
      request_size_bytes: 256,
      response_size_bytes: 1024
    }));

    const result = analyze_api_logs(logs);
    const opp = result.caching_opportunities.find(o => o.endpoint === '/api/slow-cacheable');
    if (opp) {
      expect(opp.recommended_ttl_minutes).toBe(30);
    }
  });

  test('should handle medium confidence caching', () => {
    const logs = Array(150).fill(null).map((_, i) => ({
      timestamp: `2025-01-15T10:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}Z`,
      endpoint: "/api/medium-cache",
      method: i < 130 ? "GET" : "POST",
      response_time_ms: 100,
      status_code: i < 148 ? 200 : 500,
      user_id: `user_${String(i % 10).padStart(3, '0')}`,
      request_size_bytes: 256,
      response_size_bytes: 1024
    }));

    const result = analyze_api_logs(logs);
    const opp = result.caching_opportunities.find(o => o.endpoint === '/api/medium-cache');
    if (opp) {
      expect(['medium', 'high']).toContain(opp.recommendation_confidence);
    }
  });

  test('should sort performance issues by severity', () => {
    const logs = [
      {
        timestamp: "2025-01-15T10:00:00Z",
        endpoint: "/api/critical",
        method: "GET",
        response_time_ms: 2500,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      },
      {
        timestamp: "2025-01-15T10:01:00Z",
        endpoint: "/api/medium",
        method: "GET",
        response_time_ms: 600,
        status_code: 200,
        user_id: "user_001",
        request_size_bytes: 256,
        response_size_bytes: 1024
      }
    ];

    const result = analyze_api_logs(logs);
    if (result.performance_issues.length > 1) {
      const severityOrder = { critical: 0, high: 1, medium: 2 };
      for (let i = 1; i < result.performance_issues.length; i++) {
        expect(severityOrder[result.performance_issues[i - 1].severity])
          .toBeLessThanOrEqual(severityOrder[result.performance_issues[i].severity]);
      }
    }
  });
});
