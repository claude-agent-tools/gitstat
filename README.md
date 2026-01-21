# gitstat

Git repository statistics and analytics CLI.

Get detailed insights into your git repository: commits, contributors, code changes, activity patterns, and more.

## Installation

```bash
npm install -g @claude-agent/gitstat
```

Or use directly with npx:

```bash
npx @claude-agent/gitstat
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
╔══════════════════════════════════════════════════════════════╗
║                     Git Repository Statistics                 ║
╚══════════════════════════════════════════════════════════════╝

📁 Repository: my-project
🌿 Branch:     main
🔗 Remote:     git@github.com:user/my-project.git

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Summary
   Commits:      1,234
   Files:        567
   Contributors: 12
   Branches:     5 local, 8 remote
   Tags:         23

📝 Code Changes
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

## Requirements

- Node.js 14+
- Git installed and accessible in PATH

## License

MIT
