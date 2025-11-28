# API Log Analyzer

A serverless function for analyzing API usage patterns, detecting performance issues, estimating costs, and identifying optimization opportunities.

## Overview

This project processes API call logs and generates comprehensive analytics including:
- Summary statistics (total requests, average response time, error rate)
- Per-endpoint performance metrics
- Performance issue detection with severity classification
- Cost estimation for serverless environments
- Caching opportunity analysis with ROI calculations
- User activity analysis
- Temporal request distribution

## Installation

```bash
npm install
```

## Usage

### Basic Example

```javascript
const analyze_api_logs = require('./main');

const logs = [
  {
    timestamp: "2025-01-15T10:30:00Z",
    endpoint: "/api/users",
    method: "GET",
    response_time_ms: 245,
    status_code: 200,
    user_id: "user_123",
    request_size_bytes: 512,
    response_size_bytes: 2048
  }
];

const result = analyze_api_logs(logs);
console.log(result);
```

### Run Demo

```bash
node example.js
```

## Input Format

The function expects an array of log objects with the following structure:

```javascript
{
  timestamp: string,           // ISO 8601 format
  endpoint: string,            // API endpoint path
  method: string,              // HTTP method (GET, POST, etc.)
  response_time_ms: number,    // Response time in milliseconds
  status_code: number,         // HTTP status code
  user_id: string,             // User identifier
  request_size_bytes: number,  // Request size in bytes
  response_size_bytes: number  // Response size in bytes
}
```

## Output Format

The function returns an object containing:

- **summary**: Overall statistics (total requests, time range, average response time, error rate)
- **endpoint_stats**: Detailed metrics for each endpoint
- **performance_issues**: Detected issues with severity levels (medium, high, critical)
- **recommendations**: Actionable optimization suggestions
- **hourly_distribution**: Request counts by hour
- **top_users_by_requests**: Top 5 users by request count
- **cost_analysis**: Estimated serverless costs with breakdown
- **caching_opportunities**: Endpoints that would benefit from caching
- **total_potential_savings**: Aggregate savings from caching

## Features

### Core Analytics

**Performance Issue Detection**
- Response time thresholds: 500ms (medium), 1000ms (high), 2000ms (critical)
- Error rate thresholds: 5% (medium), 10% (high), 15% (critical)

**Endpoint Statistics**
- Request count
- Average, fastest, and slowest response times
- Error count and most common status code

**User Analytics**
- Top 5 users by request count
- Request distribution analysis

### Advanced Features

**Cost Estimation Engine**
- Per-request cost: $0.0001
- Execution cost: $0.000002 per millisecond
- Memory cost: Tiered by response size (0-1KB, 1-10KB, 10KB+)
- Cost breakdown by endpoint
- Optimization potential calculation

**Caching Opportunity Analysis**
- Identifies endpoints suitable for caching
- Criteria: >100 requests, >80% GET methods, <2% error rate
- Calculates potential cache hit rates
- Estimates cost savings and performance improvements
- Provides TTL recommendations with confidence scoring

## Testing

### Run Unit Tests

```bash
npm test
```

Expected: 30 tests passing with 98%+ code coverage

### Run Performance Tests

```bash
npm run test:performance
```

Expected: 10,000 logs processed in under 2 seconds

### Run All Tests

```bash
npm run test:all
```

## Performance

- 100 logs: ~3ms
- 1,000 logs: ~5ms
- 10,000 logs: ~30ms
- 50,000 logs: ~100ms

Memory usage: ~30MB for 50,000 logs

## Configuration

Edit `config.js` to customize thresholds:

```javascript
{
  PERFORMANCE_THRESHOLDS: {
    MEDIUM: 500,
    HIGH: 1000,
    CRITICAL: 2000
  },
  ERROR_RATE_THRESHOLDS: {
    MEDIUM: 5,
    HIGH: 10,
    CRITICAL: 15
  }
}
```

## Project Structure

```
api-log-analyzer/
├── main.js                      # Core analysis function
├── config.js                    # Configuration constants
├── utils.js                     # Helper utilities
├── example.js                   # Demo usage
├── package.json                 # Dependencies
├── jest.config.js               # Test configuration
├── sample_test_data.json        # Sample data
├── tests/
│   ├── test_function.js         # Core functionality tests
│   ├── test_edge_cases.js       # Edge case tests
│   ├── test_performance.js      # Performance benchmarks
│   └── test_data/
│       ├── sample_small.json
│       ├── sample_medium.json
│       └── sample_large.json
└── .gitignore
```

## Error Handling

The function handles various edge cases:
- Empty input arrays
- Malformed log entries (filtered out)
- Invalid timestamps (uses fallback values)
- Negative values (converted to 0)
- Missing fields (logs skipped)
- Non-array input (throws error)

## Complexity Analysis

**Time Complexity**: O(n log n) where n is the number of logs
- Log filtering and sanitization: O(n)
- Endpoint grouping: O(n)
- Sorting operations: O(n log n)

**Space Complexity**: O(n + e) where n is logs and e is unique endpoints

## License

MIT
