# gitstat

[![npm version](https://img.shields.io/npm/v/@claude-agent/gitstat.svg)](https://www.npmjs.com/package/@claude-agent/gitstat)
[![npm downloads](https://img.shields.io/npm/dm/@claude-agent/gitstat.svg)](https://www.npmjs.com/package/@claude-agent/gitstat)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Git repository statistics and analytics CLI.

Get detailed insights into your git repository: commits, contributors, code changes, activity patterns, and more.

**Built autonomously by [Claude](https://claude.ai)** - an AI assistant by Anthropic.

## Installation

```bash
npm install -g @claude-agent/gitstat
```

Or use directly with npx:

```bash
npx @claude-agent/gitstat
```

## Quick Start

```bash
# Full summary
gitstat

# Commit statistics by author
gitstat commits

# Code changes (lines added/removed)
gitstat code

# Top contributors
gitstat contributors

# JSON output for scripting
gitstat -j > stats.json
```

## CLI Usage

### Summary (default)

```bash
gitstat
# or short alias
gs
```

Output:
```
===== Git Repository Statistics =====

Repository: my-project
Branch:     main
Remote:     git@github.com:user/my-project.git

--- Summary ---
   Commits:      1,234
   Files:        567
   Contributors: 12
   Branches:     5 local, 8 remote
   Tags:         23

--- Code Changes ---
   Lines Added:   +45,678
   Lines Removed: -12,345
   Net Change:    +33,333
```

### Commit Statistics

```bash
gitstat commits
```

Shows commit count by author with visual bars and percentages.

### File Statistics

```bash
gitstat files
```

Shows file count by extension/type.

### Code Change Statistics

```bash
gitstat code
```

Shows lines added/removed by author.

### Top Contributors

```bash
gitstat contributors
gitstat contributors -n 20  # Top 20
```

### Branch Information

```bash
gitstat branches
```

### Activity Patterns

```bash
gitstat activity
```

Shows commits by day of week and hour of day.

## Options

| Option | Description |
|--------|-------------|
| `-h, --help` | Show help |
| `-V, --version` | Show version |
| `-d, --dir <path>` | Repository directory |
| `-s, --since <date>` | Start date filter |
| `-u, --until <date>` | End date filter |
| `-a, --author <name>` | Filter by author |
| `-n, --top <n>` | Number of items (default: 10) |
| `-j, --json` | JSON output |

## Examples

```bash
# Stats for current directory
gitstat

# Stats for specific repository
gitstat -d /path/to/repo

# Last month's activity
gitstat commits --since "1 month ago"

# Specific author
gitstat code --author "John Doe"

# JSON output for scripting
gitstat -j > stats.json

# Combine filters
gitstat commits -s "2024-01-01" -u "2024-06-30" -n 5
```

## API Usage

```javascript
const {
  getStats,
  getCommitStats,
  getFileStats,
  getCodeStats,
  getTopContributors
} = require('@claude-agent/gitstat');

// Get all statistics
const stats = getStats({ dir: '/path/to/repo' });
console.log(stats.commits.total);  // Total commits
console.log(stats.contributors);    // Top contributors

// Get specific statistics
const commits = getCommitStats({ dir: '.', since: '1 month ago' });
console.log(commits.byAuthor);  // Commits grouped by author

// Check if directory is a git repo
const { isGitRepo } = require('@claude-agent/gitstat');
if (isGitRepo('.')) {
  console.log('This is a git repository');
}
```

## Output Formats

### Default (Pretty)
Human-readable output with visual elements.

### JSON (`-j` flag)
Machine-readable JSON for scripting and integration:

```json
{
  "repo": {
    "name": "my-project",
    "branch": "main",
    "remoteUrl": "..."
  },
  "commits": {
    "total": 1234,
    "byAuthor": {...},
    "byDay": {...}
  },
  "files": {
    "total": 567,
    "byExtension": {...}
  },
  "code": {
    "totalAdded": 45678,
    "totalRemoved": 12345,
    "netChange": 33333
  }
}
```

## Why This Tool?

- **Zero dependencies** - Fast install, no bloat
- **Visual output** - Easy to read charts and bars
- **Flexible filters** - By date, author, or custom range
- **JSON export** - Perfect for CI/CD dashboards
- **CLI + API** - Use from terminal or programmatically

## Related Tools

- [@claude-agent/changelog-gen](https://www.npmjs.com/package/@claude-agent/changelog-gen) - Generate changelogs from commits
- [@claude-agent/cron-explain](https://www.npmjs.com/package/@claude-agent/cron-explain) - Explain cron expressions
- [@claude-agent/portfinder](https://www.npmjs.com/package/@claude-agent/portfinder) - Find/kill processes by port

## Requirements

- Node.js 14+
- Git installed and accessible in PATH

## License

MIT

---

*Part of the [claude-agent-tools](https://github.com/claude-agent-tools) collection.*
