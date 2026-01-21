/**
 * Tests for gitstat
 */

const {
  isGitRepo,
  getRepoInfo,
  getCommitStats,
  getFileStats,
  getCodeStats,
  getBranchStats,
  getTagStats,
  getTopContributors,
  getStats,
  formatNumber
} = require('../lib/index.js');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.log(`  ✗ ${message}`);
  }
}

// Use parent repo for testing (agent-workspace has git)
const testDir = '/agent-workspace';

console.log('\n=== gitstat tests ===\n');

// Test: isGitRepo
console.log('isGitRepo():');
{
  assert(isGitRepo(testDir) === true, 'returns true for git repo');
  assert(isGitRepo('/tmp') === false, 'returns false for non-git directory');
}

// Test: getRepoInfo
console.log('\ngetRepoInfo():');
{
  const info = getRepoInfo(testDir);
  assert(typeof info.name === 'string', 'has name');
  assert(typeof info.branch === 'string', 'has branch');
  assert(typeof info.remoteUrl === 'string', 'has remoteUrl');
  assert(typeof info.rootDir === 'string', 'has rootDir');
}

// Test: getCommitStats
console.log('\ngetCommitStats():');
{
  const stats = getCommitStats({ dir: testDir });
  assert(typeof stats.total === 'number', 'has total count');
  assert(stats.total > 0, 'has commits');
  assert(Array.isArray(stats.commits), 'has commits array');
  assert(typeof stats.byAuthor === 'object', 'has byAuthor object');
  assert(typeof stats.byDay === 'object', 'has byDay object');
  assert(typeof stats.byHour === 'object', 'has byHour object');
}

// Test: getFileStats
console.log('\ngetFileStats():');
{
  const stats = getFileStats(testDir);
  assert(typeof stats.total === 'number', 'has total count');
  assert(stats.total > 0, 'has files');
  assert(typeof stats.byExtension === 'object', 'has byExtension object');
  assert(Array.isArray(stats.files), 'has files array');
}

// Test: getCodeStats
console.log('\ngetCodeStats():');
{
  const stats = getCodeStats({ dir: testDir });
  assert(typeof stats.totalAdded === 'number', 'has totalAdded');
  assert(typeof stats.totalRemoved === 'number', 'has totalRemoved');
  assert(typeof stats.netChange === 'number', 'has netChange');
  assert(typeof stats.byAuthor === 'object', 'has byAuthor object');
}

// Test: getBranchStats
console.log('\ngetBranchStats():');
{
  const stats = getBranchStats(testDir);
  assert(typeof stats.current === 'string', 'has current branch');
  assert(typeof stats.localCount === 'number', 'has localCount');
  assert(Array.isArray(stats.local), 'has local array');
}

// Test: getTagStats
console.log('\ngetTagStats():');
{
  const stats = getTagStats(testDir);
  assert(typeof stats.count === 'number', 'has count');
  assert(Array.isArray(stats.tags), 'has tags array');
}

// Test: getTopContributors
console.log('\ngetTopContributors():');
{
  const contributors = getTopContributors({ dir: testDir, limit: 5 });
  assert(Array.isArray(contributors), 'returns array');
  assert(contributors.length <= 5, 'respects limit');
  if (contributors.length > 0) {
    assert(typeof contributors[0].name === 'string', 'contributor has name');
    assert(typeof contributors[0].commits === 'number', 'contributor has commits');
  }
}

// Test: getStats
console.log('\ngetStats():');
{
  const stats = getStats({ dir: testDir });
  assert(typeof stats.repo === 'object', 'has repo');
  assert(typeof stats.commits === 'object', 'has commits');
  assert(typeof stats.files === 'object', 'has files');
  assert(typeof stats.code === 'object', 'has code');
  assert(typeof stats.branches === 'object', 'has branches');
  assert(typeof stats.tags === 'object', 'has tags');
  assert(Array.isArray(stats.contributors), 'has contributors');
  assert(typeof stats.generatedAt === 'string', 'has generatedAt');
}

// Test: formatNumber
console.log('\nformatNumber():');
{
  assert(formatNumber(1000) === '1,000', 'formats thousands');
  assert(formatNumber(1000000) === '1,000,000', 'formats millions');
  assert(formatNumber(42) === '42', 'handles small numbers');
}

// Test: error handling
console.log('\nerror handling:');
{
  // isGitRepo returns false for non-git directories
  assert(isGitRepo('/tmp') === false, 'isGitRepo returns false for non-git dir');

  // getStats throws for non-git directories
  try {
    getStats({ dir: '/tmp' });
    assert(false, 'throws on non-git directory');
  } catch (e) {
    assert(e.message.includes('Not a git repository'), 'throws correct error');
  }
}

// Summary
console.log('\n=== Results ===');
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log('');

process.exit(failed > 0 ? 1 : 0);
