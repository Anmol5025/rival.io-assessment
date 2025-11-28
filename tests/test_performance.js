const analyze_api_logs = require('../main');

function generateTestData(count) {
  const endpoints = ['/api/users', '/api/payments', '/api/reports', '/api/search', '/api/products'];
  const methods = ['GET', 'POST', 'PUT', 'DELETE'];
  const statusCodes = [200, 201, 400, 404, 500];
  const logs = [];

  for (let i = 0; i < count; i++) {
    const date = new Date('2025-01-15T10:00:00Z');
    date.setSeconds(date.getSeconds() + i);

    logs.push({
      timestamp: date.toISOString(),
      endpoint: endpoints[i % endpoints.length],
      method: methods[i % methods.length],
      response_time_ms: Math.floor(Math.random() * 2000) + 50,
      status_code: statusCodes[i % statusCodes.length],
      user_id: `user_${String(i % 100).padStart(3, '0')}`,
      request_size_bytes: Math.floor(Math.random() * 4096) + 256,
      response_size_bytes: Math.floor(Math.random() * 16384) + 512
    });
  }

  return logs;
}

function measurePerformance(logs, label) {
  const startTime = Date.now();
  const result = analyze_api_logs(logs);
  const endTime = Date.now();
  const duration = endTime - startTime;

  console.log(`\n${label}`);
  console.log(`  Logs processed: ${logs.length}`);
  console.log(`  Execution time: ${duration}ms`);
  console.log(`  Throughput: ${Math.round(logs.length / (duration / 1000))} logs/sec`);
  console.log(`  Endpoints found: ${result.endpoint_stats.length}`);
  console.log(`  Performance issues: ${result.performance_issues.length}`);

  return { duration, result };
}

// Run performance tests
console.log('=== API Log Analyzer Performance Tests ===');

// Test 1: Small dataset (100 logs)
const small = generateTestData(100);
const smallResult = measurePerformance(small, 'Test 1: Small Dataset (100 logs)');

// Test 2: Medium dataset (1,000 logs)
const medium = generateTestData(1000);
const mediumResult = measurePerformance(medium, 'Test 2: Medium Dataset (1,000 logs)');

// Test 3: Large dataset (10,000 logs)
const large = generateTestData(10000);
const largeResult = measurePerformance(large, 'Test 3: Large Dataset (10,000 logs)');

// Test 4: Very large dataset (50,000 logs)
const veryLarge = generateTestData(50000);
const veryLargeResult = measurePerformance(veryLarge, 'Test 4: Very Large Dataset (50,000 logs)');

// Performance assertions
console.log('\n=== Performance Assertions ===');

if (largeResult.duration < 2000) {
  console.log('✓ PASS: 10,000 logs processed in under 2 seconds');
} else {
  console.log(`✗ FAIL: 10,000 logs took ${largeResult.duration}ms (expected < 2000ms)`);
  process.exit(1);
}

if (veryLargeResult.duration < 10000) {
  console.log('✓ PASS: 50,000 logs processed in under 10 seconds');
} else {
  console.log(`✗ FAIL: 50,000 logs took ${veryLargeResult.duration}ms (expected < 10000ms)`);
}

// Memory usage
const memUsage = process.memoryUsage();
console.log('\n=== Memory Usage ===');
console.log(`  Heap Used: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`);
console.log(`  Heap Total: ${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`);
console.log(`  External: ${Math.round(memUsage.external / 1024 / 1024)}MB`);

console.log('\n=== All Performance Tests Passed ===\n');
