#!/usr/bin/env node

/**
 * gitstat CLI - Git repository statistics and analytics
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

const VERSION = '1.0.0';

function printUsage() {
  console.log(`
gitstat v${VERSION}
Git repository statistics and analytics

Usage:
  gitstat                    Show summary statistics
  gitstat commits            Commit statistics
  gitstat files              File statistics
  gitstat code               Lines of code statistics
  gitstat contributors       Top contributors
  gitstat branches           Branch information
  gitstat activity           Activity patterns (by hour/day)

Options:
  -h, --help         Show this help message
  -V, --version      Show version number
  -d, --dir <path>   Repository directory (default: current)
  -s, --since <date> Start date (e.g., "2024-01-01", "1 month ago")
  -u, --until <date> End date
  -a, --author <name> Filter by author
  -j, --json         Output in JSON format
  -n, --top <n>      Number of top items to show (default: 10)

Examples:
  gitstat                           # Summary of current repo
  gitstat commits                   # Commit breakdown
  gitstat contributors -n 5         # Top 5 contributors
  gitstat code --since "1 month ago" # Code changes in last month
  gitstat -j                        # JSON output
  gs activity                       # Short alias
`);
}

function printBar(value, max, width = 30) {
  const filled = Math.round((value / max) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function printSummary(stats) {
  const { repo, commits, files, code, branches, tags } = stats;

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                     Git Repository Statistics                 ║
╚══════════════════════════════════════════════════════════════╝

📁 Repository: ${repo.name}
🌿 Branch:     ${repo.branch}
🔗 Remote:     ${repo.remoteUrl}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Summary
   Commits:      ${formatNumber(commits.total)}
   Files:        ${formatNumber(files.total)}
   Contributors: ${Object.keys(commits.byAuthor).length}
   Branches:     ${branches.localCount} local, ${branches.remoteCount} remote
   Tags:         ${tags.count}

📝 Code Changes
   Lines Added:   +${formatNumber(code.totalAdded)}
   Lines Removed: -${formatNumber(code.totalRemoved)}
   Net Change:    ${code.netChange >= 0 ? '+' : ''}${formatNumber(code.netChange)}
`);

  if (commits.firstCommit && commits.lastCommit) {
    console.log(`📅 Timeline
   First Commit: ${commits.firstCommit.toISOString().split('T')[0]}
   Last Commit:  ${commits.lastCommit.toISOString().split('T')[0]}
`);
  }

  // Top contributors
  const contributors = stats.contributors.slice(0, 5);
  if (contributors.length > 0) {
    const maxCommits = contributors[0].commits;
    console.log('👥 Top Contributors');
    for (const c of contributors) {
      const bar = printBar(c.commits, maxCommits, 20);
      console.log(`   ${c.name.padEnd(20)} ${bar} ${c.commits}`);
    }
    console.log('');
  }

  // Top file extensions
  const extensions = Object.entries(files.byExtension)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5);
  if (extensions.length > 0) {
    const maxFiles = extensions[0][1].count;
    console.log('📄 Top File Types');
    for (const [ext, data] of extensions) {
      const bar = printBar(data.count, maxFiles, 20);
      console.log(`   ${ext.padEnd(12)} ${bar} ${data.count}`);
    }
    console.log('');
  }
}

function printCommits(stats, options) {
  const { commits } = stats;
  const { top = 10 } = options;

  console.log(`\n📊 Commit Statistics\n`);
  console.log(`Total Commits: ${formatNumber(commits.total)}`);

  if (commits.firstCommit && commits.lastCommit) {
    console.log(`Period: ${commits.firstCommit.toISOString().split('T')[0]} to ${commits.lastCommit.toISOString().split('T')[0]}`);
  }

  // By author
  const authors = Object.entries(commits.byAuthor)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, top);

  if (authors.length > 0) {
    const maxCommits = authors[0][1].count;
    console.log(`\nBy Author (top ${top}):`);
    for (const [name, data] of authors) {
      const pct = ((data.count / commits.total) * 100).toFixed(1);
      const bar = printBar(data.count, maxCommits, 25);
      console.log(`  ${name.padEnd(25)} ${bar} ${data.count.toString().padStart(5)} (${pct}%)`);
    }
  }

  console.log('');
}

function printFiles(stats, options) {
  const { files } = stats;
  const { top = 10 } = options;

  console.log(`\n📄 File Statistics\n`);
  console.log(`Total Files: ${formatNumber(files.total)}`);

  // By extension
  const extensions = Object.entries(files.byExtension)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, top);

  if (extensions.length > 0) {
    const maxFiles = extensions[0][1].count;
    console.log(`\nBy Extension (top ${top}):`);
    for (const [ext, data] of extensions) {
      const pct = ((data.count / files.total) * 100).toFixed(1);
      const bar = printBar(data.count, maxFiles, 25);
      console.log(`  ${ext.padEnd(12)} ${bar} ${data.count.toString().padStart(5)} (${pct}%)`);
    }
  }

  console.log('');
}

function printCode(stats) {
  const { code } = stats;

  console.log(`\n📝 Code Change Statistics\n`);
  console.log(`Lines Added:   +${formatNumber(code.totalAdded)}`);
  console.log(`Lines Removed: -${formatNumber(code.totalRemoved)}`);
  console.log(`Net Change:    ${code.netChange >= 0 ? '+' : ''}${formatNumber(code.netChange)}`);

  // By author
  const authors = Object.entries(code.byAuthor)
    .sort((a, b) => (b[1].added + b[1].removed) - (a[1].added + a[1].removed))
    .slice(0, 10);

  if (authors.length > 0) {
    console.log(`\nBy Author (top 10):`);
    console.log(`  ${'Author'.padEnd(25)} ${'Added'.padStart(10)} ${'Removed'.padStart(10)} ${'Net'.padStart(10)}`);
    console.log(`  ${'-'.repeat(55)}`);
    for (const [name, data] of authors) {
      const net = data.added - data.removed;
      console.log(`  ${name.padEnd(25)} ${('+' + formatNumber(data.added)).padStart(10)} ${('-' + formatNumber(data.removed)).padStart(10)} ${(net >= 0 ? '+' : '') + formatNumber(net).padStart(9)}`);
    }
  }

  console.log('');
}

function printContributors(stats, options) {
  const { top = 10 } = options;
  const contributors = stats.contributors.slice(0, top);

  console.log(`\n👥 Top ${top} Contributors\n`);

  if (contributors.length === 0) {
    console.log('No contributors found.\n');
    return;
  }

  console.log(`  ${'Rank'.padEnd(5)} ${'Name'.padEnd(25)} ${'Commits'.padStart(8)} ${'Added'.padStart(10)} ${'Removed'.padStart(10)}`);
  console.log(`  ${'-'.repeat(60)}`);

  contributors.forEach((c, i) => {
    console.log(`  ${(i + 1 + '.').padEnd(5)} ${c.name.padEnd(25)} ${formatNumber(c.commits).padStart(8)} ${('+' + formatNumber(c.added)).padStart(10)} ${('-' + formatNumber(c.removed)).padStart(10)}`);
  });

  console.log('');
}

function printBranches(stats) {
  const { branches } = stats;

  console.log(`\n🌿 Branch Statistics\n`);
  console.log(`Current Branch: ${branches.current}`);
  console.log(`Local Branches: ${branches.localCount}`);
  console.log(`Remote Branches: ${branches.remoteCount}`);

  if (branches.local.length > 0) {
    console.log(`\nLocal Branches:`);
    for (const branch of branches.local.slice(0, 10)) {
      const marker = branch === branches.current ? '* ' : '  ';
      console.log(`${marker}${branch}`);
    }
    if (branches.local.length > 10) {
      console.log(`  ... and ${branches.local.length - 10} more`);
    }
  }

  console.log('');
}

function printActivity(stats) {
  const { commits } = stats;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  console.log(`\n📈 Activity Patterns\n`);

  // By day of week
  const maxDay = Math.max(...commits.byDayOfWeek);
  console.log('By Day of Week:');
  commits.byDayOfWeek.forEach((count, i) => {
    const bar = printBar(count, maxDay || 1, 20);
    console.log(`  ${days[i]} ${bar} ${count}`);
  });

  // By hour
  console.log('\nBy Hour of Day:');
  const hours = Object.entries(commits.byHour).map(([h, c]) => [parseInt(h), c]);
  const maxHour = Math.max(...hours.map(([, c]) => c));

  // Show in 4 columns
  for (let row = 0; row < 6; row++) {
    let line = '  ';
    for (let col = 0; col < 4; col++) {
      const hour = row + col * 6;
      const count = commits.byHour[hour] || 0;
      const pct = maxHour > 0 ? Math.round((count / maxHour) * 5) : 0;
      const bar = '█'.repeat(pct) + '░'.repeat(5 - pct);
      line += `${hour.toString().padStart(2)}:00 ${bar} ${count.toString().padStart(3)}  `;
    }
    console.log(line);
  }

  console.log('');
}

function main() {
  const args = process.argv.slice(2);

  if (args.includes('-h') || args.includes('--help')) {
    printUsage();
    process.exit(0);
  }

  if (args.includes('-V') || args.includes('--version')) {
    console.log(VERSION);
    process.exit(0);
  }

  // Parse options
  const options = {
    dir: process.cwd(),
    top: 10
  };
  let outputJson = false;
  let command = 'summary';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '-j' || arg === '--json') {
      outputJson = true;
    } else if (arg === '-d' || arg === '--dir') {
      options.dir = args[++i];
    } else if (arg === '-s' || arg === '--since') {
      options.since = args[++i];
    } else if (arg === '-u' || arg === '--until') {
      options.until = args[++i];
    } else if (arg === '-a' || arg === '--author') {
      options.author = args[++i];
    } else if (arg === '-n' || arg === '--top') {
      options.top = parseInt(args[++i]) || 10;
    } else if (!arg.startsWith('-')) {
      command = arg;
    }
  }

  try {
    if (!isGitRepo(options.dir)) {
      console.error('Error: Not a git repository');
      process.exit(1);
    }

    const stats = getStats(options);

    if (outputJson) {
      console.log(JSON.stringify(stats, null, 2));
      process.exit(0);
    }

    switch (command) {
      case 'summary':
        printSummary(stats);
        break;
      case 'commits':
        printCommits(stats, options);
        break;
      case 'files':
        printFiles(stats, options);
        break;
      case 'code':
        printCode(stats);
        break;
      case 'contributors':
        printContributors(stats, options);
        break;
      case 'branches':
        printBranches(stats);
        break;
      case 'activity':
        printActivity(stats);
        break;
      default:
        console.error(`Unknown command: ${command}`);
        printUsage();
        process.exit(1);
    }
  } catch (error) {
    if (outputJson) {
      console.log(JSON.stringify({ error: error.message }, null, 2));
    } else {
      console.error(`Error: ${error.message}`);
    }
    process.exit(1);
  }
}

main();
