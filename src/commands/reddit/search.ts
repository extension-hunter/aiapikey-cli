import { searchReddit, getRedditSubreddit, listRedditPosts, getRedditComments } from '../../lib/client.js';
import { output, type Format } from '../../lib/output.js';

interface CommandLike {
  command(name: string): CommandItem;
}
interface CommandItem {
  description(d: string): CommandItem;
  option(flags: string, desc: string, def?: string): CommandItem;
  action(fn: (...args: unknown[]) => void | Promise<void>): CommandItem;
}
function handleError(e: unknown): never {
  console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}

export function registerRedditCommands(redditCmd: CommandLike) {
  const fmt = '-f, --format <format>';
  const fmtDesc = 'Output: json, table, csv, markdown';
  const fmtDef = 'json';

  // search
  redditCmd.command('search <query>').description('Search Reddit posts')
    .option('-s, --subreddit <name>', 'Restrict to a subreddit')
    .option('-l, --limit <n>', 'Max results', '25')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (query: string, o: Record<string, string>) => {
      try { const r = await searchReddit(query, o.subreddit, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // subreddit info
  redditCmd.command('subreddit <name>').description('Get subreddit info')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (name: string, o: Record<string, string>) => {
      try { output(await getRedditSubreddit(name), o.format as Format); }
      catch (e) { handleError(e); }
    });

  // posts
  redditCmd.command('posts <subreddit>').description('List subreddit posts')
    .option('--sort <sort>', 'hot, new, top, rising', 'hot')
    .option('--time <time>', 'hour, day, week, month, year, all', 'week')
    .option('-l, --limit <n>', 'Max results', '25')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (subreddit: string, o: Record<string, string>) => {
      try { const r = await listRedditPosts(subreddit, o.sort, o.time, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // comments
  redditCmd.command('comments <postId>').description('Get post comments')
    .option('-l, --limit <n>', 'Max results', '25')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (postId: string, o: Record<string, string>) => {
      try { const r = await getRedditComments(postId, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });
}
