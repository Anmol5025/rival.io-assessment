const analyze_api_logs = require('./main');
const fs = require('fs');

const logs = JSON.parse(fs.readFileSync('sample_test_data.json', 'utf8'));

console.log('=== API Log Analyzer Demo ===\n');
console.log(`Analyzing ${logs.length} API logs...\n`);

const result = analyze_api_logs(logs);

console.log('📊 SUMMARY');
console.log('─'.repeat(50));
console.log(`Total Requests: ${result.summary.total_requests}`);
console.log(`Time Range: ${result.summary.time_range.start} to ${result.summary.time_range.end}`);
console.log(`Average Response Time: ${result.summary.avg_response_time_ms}ms`);
console.log(`Error Rate: ${result.summary.error_rate_percentage}%`);

console.log('\n📈 ENDPOINT STATISTICS');
console.log('─'.repeat(50));
result.endpoint_stats.forEach(stat => {
  console.log(`\n${stat.endpoint}`);
  console.log(`  Requests: ${stat.request_count}`);
  console.log(`  Avg Response: ${stat.avg_response_time_ms}ms`);
  console.log(`  Range: ${stat.fastest_request_ms}ms - ${stat.slowest_request_ms}ms`);
  console.log(`  Errors: ${stat.error_count}`);
  console.log(`  Most Common Status: ${stat.most_common_status}`);
});

console.log('\n⚠️  PERFORMANCE ISSUES');
console.log('─'.repeat(50));
if (result.performance_issues.length === 0) {
  console.log('No critical issues detected ✓');
} else {
  result.performance_issues.forEach(issue => {
    const emoji = issue.severity === 'critical' ? '🔴' : issue.severity === 'high' ? '🟠' : '🟡';
    console.log(`${emoji} ${issue.type.toUpperCase()} - ${issue.endpoint}`);
    if (issue.type === 'slow_endpoint') {
      console.log(`   Avg: ${issue.avg_response_time_ms}ms (threshold: ${issue.threshold_ms}ms)`);
    } else {
      console.log(`   Error Rate: ${issue.error_rate_percentage}%`);
    }
    console.log(`   Severity: ${issue.severity}`);
  });
}

console.log('\n💡 RECOMMENDATIONS');
console.log('─'.repeat(50));
result.recommendations.forEach((rec, i) => {
  console.log(`${i + 1}. ${rec}`);
});

console.log('\n💰 COST ANALYSIS');
console.log('─'.repeat(50));
console.log(`Total Cost: $${result.cost_analysis.total_cost_usd}`);
console.log(`  Request Costs: $${result.cost_analysis.cost_breakdown.request_costs}`);
console.log(`  Execution Costs: $${result.cost_analysis.cost_breakdown.execution_costs}`);
console.log(`  Memory Costs: $${result.cost_analysis.cost_breakdown.memory_costs}`);
console.log(`\nOptimization Potential: $${result.cost_analysis.optimization_potential_usd}`);

console.log('\n🔄 CACHING OPPORTUNITIES');
console.log('─'.repeat(50));
if (result.caching_opportunities.length === 0) {
  console.log('No caching opportunities identified');
} else {
  result.caching_opportunities.forEach(opp => {
    console.log(`\n${opp.endpoint}`);
    console.log(`  Cache Hit Rate: ${opp.potential_cache_hit_rate}%`);
    console.log(`  Requests Saved: ${opp.potential_requests_saved} / ${opp.current_requests}`);
    console.log(`  Cost Savings: $${opp.estimated_cost_savings_usd}`);
    console.log(`  Recommended TTL: ${opp.recommended_ttl_minutes} minutes`);
    console.log(`  Confidence: ${opp.recommendation_confidence}`);
  });
  
  console.log('\n📊 TOTAL POTENTIAL SAVINGS');
  console.log(`  Requests Eliminated: ${result.total_potential_savings.requests_eliminated}`);
  console.log(`  Cost Savings: $${result.total_potential_savings.cost_savings_usd}`);
  console.log(`  Performance Improvement: ${result.total_potential_savings.performance_improvement_ms}ms`);
}

console.log('\n👥 TOP USERS');
console.log('─'.repeat(50));
result.top_users_by_requests.forEach((user, i) => {
  console.log(`${i + 1}. ${user.user_id}: ${user.request_count} requests`);
});

console.log('\n⏰ HOURLY DISTRIBUTION');
console.log('─'.repeat(50));
Object.entries(result.hourly_distribution)
  .sort(([a], [b]) => a.localeCompare(b))
  .forEach(([hour, count]) => {
    const bar = '█'.repeat(Math.ceil(count / 2));
    console.log(`${hour}: ${bar} ${count}`);
  });

console.log('\n' + '='.repeat(50));
console.log('Analysis complete! ✓');
console.log('='.repeat(50) + '\n');
