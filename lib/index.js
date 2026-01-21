/**
 * gitstat - Git repository statistics and analytics
 *
 * Provides detailed statistics about a git repository including:
 * - Commit statistics by author
 * - Code change metrics
 * - File type breakdown
 * - Activity patterns
 */

const { execSync } = require('child_process');
const path = require('path');

/**
 * Execute a git command and return stdout
 * @param {string} cmd - Git command (without 'git' prefix)
 * @param {string} cwd - Working directory
 * @returns {string} Command output
 */
function git(cmd, cwd = process.cwd()) {
  try {
    return execSync(`git ${cmd}`, {
      cwd,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    }).trim();
  } catch (error) {
    if (error.message.includes('not a git repository')) {
      throw new Error('Not a git repository');
    }
    return '';
  }
}

/**
 * Check if directory is a git repository
 * @param {string} dir - Directory path
 * @returns {boolean}
 */
function isGitRepo(dir = process.cwd()) {
  try {
    git('rev-parse --git-dir', dir);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get repository info
 * @param {string} dir - Repository directory
 * @returns {object} Repository information
 */
function getRepoInfo(dir = process.cwd()) {
  const remoteUrl = git('config --get remote.origin.url', dir) || 'local';
  const branch = git('rev-parse --abbrev-ref HEAD', dir);
  const rootDir = git('rev-parse --show-toplevel', dir);

  // Extract repo name from URL or directory
  let name = path.basename(rootDir);
  if (remoteUrl !== 'local') {
    const match = remoteUrl.match(/\/([^\/]+?)(\.git)?$/);
    if (match) name = match[1];
  }

  return {
    name,
    branch,
    remoteUrl,
    rootDir
  };
}

/**
 * Get commit statistics
 * @param {object} options - Options
 * @returns {object} Commit statistics
 */
function getCommitStats(options = {}) {
  const { dir = process.cwd(), since, until, author } = options;

  let cmd = 'log --pretty=format:"%H|%an|%ae|%at|%s"';
  if (since) cmd += ` --since="${since}"`;
  if (until) cmd += ` --until="${until}"`;
  if (author) cmd += ` --author="${author}"`;

  const output = git(cmd, dir);
  if (!output) return { total: 0, commits: [], byAuthor: {}, byDay: {}, byHour: {} };

  const commits = output.split('\n').map(line => {
    const [hash, author, email, timestamp, subject] = line.split('|');
    const date = new Date(parseInt(timestamp) * 1000);
    return {
      hash,
      author,
      email,
      date,
      subject,
      day: date.toISOString().split('T')[0],
      hour: date.getHours(),
      dayOfWeek: date.getDay()
    };
  });

  // Group by author
  const byAuthor = {};
  for (const commit of commits) {
    if (!byAuthor[commit.author]) {
      byAuthor[commit.author] = { count: 0, email: commit.email, commits: [] };
    }
    byAuthor[commit.author].count++;
    byAuthor[commit.author].commits.push(commit.hash);
  }

  // Group by day
  const byDay = {};
  for (const commit of commits) {
    byDay[commit.day] = (byDay[commit.day] || 0) + 1;
  }

  // Group by hour
  const byHour = {};
  for (let i = 0; i < 24; i++) byHour[i] = 0;
  for (const commit of commits) {
    byHour[commit.hour]++;
  }

  // Group by day of week
  const byDayOfWeek = [0, 0, 0, 0, 0, 0, 0];
  for (const commit of commits) {
    byDayOfWeek[commit.dayOfWeek]++;
  }

  return {
    total: commits.length,
    commits,
    byAuthor,
    byDay,
    byHour,
    byDayOfWeek,
    firstCommit: commits[commits.length - 1]?.date,
    lastCommit: commits[0]?.date
  };
}

/**
 * Get file statistics
 * @param {string} dir - Repository directory
 * @returns {object} File statistics
 */
function getFileStats(dir = process.cwd()) {
  const output = git('ls-files', dir);
  if (!output) return { total: 0, byExtension: {}, files: [] };

  const files = output.split('\n').filter(Boolean);

  // Group by extension
  const byExtension = {};
  for (const file of files) {
    const ext = path.extname(file).toLowerCase() || '(no ext)';
    if (!byExtension[ext]) {
      byExtension[ext] = { count: 0, files: [] };
    }
    byExtension[ext].count++;
    byExtension[ext].files.push(file);
  }

  return {
    total: files.length,
    byExtension,
    files
  };
}

/**
 * Get code change statistics (lines added/removed)
 * @param {object} options - Options
 * @returns {object} Code change statistics
 */
function getCodeStats(options = {}) {
  const { dir = process.cwd(), since, until } = options;

  let cmd = 'log --pretty=format:"%an" --numstat';
  if (since) cmd += ` --since="${since}"`;
  if (until) cmd += ` --until="${until}"`;

  const output = git(cmd, dir);
  if (!output) return { totalAdded: 0, totalRemoved: 0, byAuthor: {} };

  const lines = output.split('\n');
  const byAuthor = {};
  let currentAuthor = null;
  let totalAdded = 0;
  let totalRemoved = 0;

  for (const line of lines) {
    if (!line.includes('\t')) {
      // Author line
      currentAuthor = line.trim();
      if (currentAuthor && !byAuthor[currentAuthor]) {
        byAuthor[currentAuthor] = { added: 0, removed: 0, files: 0 };
      }
    } else if (currentAuthor) {
      // File stats line: added\tremoved\tfilename
      const [added, removed] = line.split('\t');
      const addedNum = added === '-' ? 0 : parseInt(added) || 0;
      const removedNum = removed === '-' ? 0 : parseInt(removed) || 0;

      byAuthor[currentAuthor].added += addedNum;
      byAuthor[currentAuthor].removed += removedNum;
      byAuthor[currentAuthor].files++;
      totalAdded += addedNum;
      totalRemoved += removedNum;
    }
  }

  return {
    totalAdded,
    totalRemoved,
    netChange: totalAdded - totalRemoved,
    byAuthor
  };
}

/**
 * Get branch statistics
 * @param {string} dir - Repository directory
 * @returns {object} Branch statistics
 */
function getBranchStats(dir = process.cwd()) {
  const localOutput = git('branch --list', dir);
  const remoteOutput = git('branch -r', dir);

  const local = localOutput.split('\n')
    .map(b => b.replace(/^\*?\s*/, '').trim())
    .filter(Boolean);

  const remote = remoteOutput.split('\n')
    .map(b => b.trim())
    .filter(b => b && !b.includes('HEAD'));

  const current = git('rev-parse --abbrev-ref HEAD', dir);

  return {
    current,
    localCount: local.length,
    remoteCount: remote.length,
    local,
    remote
  };
}

/**
 * Get tag statistics
 * @param {string} dir - Repository directory
 * @returns {object} Tag statistics
 */
function getTagStats(dir = process.cwd()) {
  const output = git('tag --list', dir);
  const tags = output.split('\n').filter(Boolean);

  return {
    count: tags.length,
    tags,
    latest: tags[tags.length - 1] || null
  };
}

/**
 * Get top contributors
 * @param {object} options - Options
 * @returns {object[]} Top contributors
 */
function getTopContributors(options = {}) {
  const { dir = process.cwd(), limit = 10 } = options;

  const commitStats = getCommitStats({ dir });
  const codeStats = getCodeStats({ dir });

  const contributors = Object.entries(commitStats.byAuthor)
    .map(([name, data]) => ({
      name,
      email: data.email,
      commits: data.count,
      added: codeStats.byAuthor[name]?.added || 0,
      removed: codeStats.byAuthor[name]?.removed || 0
    }))
    .sort((a, b) => b.commits - a.commits)
    .slice(0, limit);

  return contributors;
}

/**
 * Get comprehensive repository statistics
 * @param {object} options - Options
 * @returns {object} All statistics
 */
function getStats(options = {}) {
  const { dir = process.cwd() } = options;

  if (!isGitRepo(dir)) {
    throw new Error('Not a git repository');
  }

  return {
    repo: getRepoInfo(dir),
    commits: getCommitStats(options),
    files: getFileStats(dir),
    code: getCodeStats(options),
    branches: getBranchStats(dir),
    tags: getTagStats(dir),
    contributors: getTopContributors({ ...options, limit: 10 }),
    generatedAt: new Date().toISOString()
  };
}

/**
 * Format a number with commas
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format bytes to human readable
 * @param {number} bytes - Bytes
 * @returns {string} Formatted size
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

module.exports = {
  isGitRepo,
  getRepoInfo,
  getCommitStats,
  getFileStats,
  getCodeStats,
  getBranchStats,
  getTagStats,
  getTopContributors,
  getStats,
  formatNumber,
  formatBytes
};
