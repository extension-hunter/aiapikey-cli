#!/usr/bin/env node

import { Command } from 'commander';
import { getApiKey, getBaseUrl } from './lib/config.js';
import { loginCommand } from './commands/login.js';
import { registerXCommands } from './commands/x/search.js';
import { registerRedditCommands } from './commands/reddit/search.js';

const program = new Command();

program
  .name('aiapikey')
  .description('CLI for the AI API Key — unified X/Twitter and Reddit data API')
  .version('0.4.0')
  .option('-k, --key <key>', 'API key (overrides saved config)');

program.hook('preAction', () => {
  const opts = program.opts();
  if (opts.key) process.env.AIAPIKEY_API_KEY = opts.key;
});

// login
loginCommand(program);

// x <subcommand> — 14 commands
const xCmd = program.command('x').description('X / Twitter commands (14 endpoints)');
registerXCommands(xCmd);

// reddit <subcommand> — 4 commands
const redditCmd = program.command('reddit').description('Reddit commands (4 endpoints)');
registerRedditCommands(redditCmd);

// docs
program
  .command('docs')
  .description('Print API documentation')
  .action(() => {
    console.log(`AI API Key — CLI v0.3.1
Base URL: ${getBaseUrl()}
Auth: ${getApiKey() ? '✓ Key configured' : '✗ Not configured (run: aiapikey login)'}

X / Twitter:
  aiapikey x search <query> [--type Latest]       Search tweets
  aiapikey x timeline <username>                   User timeline
  aiapikey x tweet <id>                            Single tweet
  aiapikey x tweet-replies <id>                    Tweet replies
  aiapikey x retweets <id>                         Who retweeted
  aiapikey x thread <id>                           Tweet thread
  aiapikey x user <id> [--username <name>]         User profile
  aiapikey x followers <username>                  User followers
  aiapikey x following <username>                  Who user follows
  aiapikey x media <username>                      User media
  aiapikey x replies <username>                    User replies
  aiapikey x trends [--country <name>]             Trending topics
  aiapikey x list-members <listId>                 List members
  aiapikey x list-timeline <listId>                List tweets

Reddit:
  aiapikey reddit search <query> [--subreddit <name>]   Search posts
  aiapikey reddit subreddit <name>                      Subreddit info
  aiapikey reddit posts <subreddit> [--sort top]        List posts
  aiapikey reddit comments <postId>                     Post comments

Other:
  aiapikey login [--key <key>]                    Save your API key
  aiapikey docs                                   Show this help

Output formats: --format json (default), table, csv, markdown
`);
  });

program.parse();
