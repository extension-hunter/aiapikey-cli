import { searchX, getXTimeline, getXTweet, getXTweetReplies, getXTweetRetweets, getXTweetThread, getXUser, getXFollowers, getXFollowing, getXMedia, getXReplies, getXListMembers, getXListTimeline, getXTrends } from '../../lib/client.js';
import { output, type Format } from '../../lib/output.js';

// Shared types
interface CommandLike {
  command(name: string): CommandItem;
}
interface CommandItem {
  description(d: string): CommandItem;
  option(flags: string, desc: string, def?: string): CommandItem;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action(fn: (...args: any[]) => void | Promise<void>): CommandItem;
}
function handleError(e: unknown): never {
  console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}

export function registerXCommands(xCmd: CommandLike) {
  const fmt = '-f, --format <format>';
  const fmtDesc = 'Output: json, table, csv, markdown';
  const fmtDef = 'json';
  const cursorOpt = '--cursor <cursor>';
  const cursorDesc = 'Pagination cursor from previous response (nextCursor)';

  // search
  xCmd.command('search <query>').description('Search X/Twitter tweets')
    .option('-t, --type <type>', 'Top, Latest', 'Latest')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (query: string, o: Record<string, string>) => {
      try { const r = await searchX(query, o.type as 'Top', o.cursor); if (parseInt(o.limit) > 0) r.tweets = r.tweets.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // timeline
  xCmd.command('timeline <username>').description('Get user timeline')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (username: string, o: Record<string, string>) => {
      try { const r = await getXTimeline(username, o.cursor); if (parseInt(o.limit) > 0) r.tweets = r.tweets.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // tweet (single)
  xCmd.command('tweet <id>').description('Get a single tweet by ID')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (id: string, o: Record<string, string>) => {
      try { output(await getXTweet(id), o.format as Format); }
      catch (e) { handleError(e); }
    });

  // tweet replies
  xCmd.command('tweet-replies <id>').description('Get replies to a tweet')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (id: string, o: Record<string, string>) => {
      try { const r = await getXTweetReplies(id, o.cursor); if (parseInt(o.limit) > 0) r.tweets = r.tweets.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // tweet retweets
  xCmd.command('retweets <id>').description('Get who retweeted a tweet')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (id: string, o: Record<string, string>) => {
      try { const r = await getXTweetRetweets(id, o.cursor); if (parseInt(o.limit) > 0) r.retweeters = r.retweeters.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // tweet thread
  xCmd.command('thread <id>').description('Get tweet thread')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (id: string, o: Record<string, string>) => {
      try { output(await getXTweetThread(id, o.cursor), o.format as Format); }
      catch (e) { handleError(e); }
    });

  // user
  xCmd.command('user [id]').description('Get user profile (by id or --username)')
    .option('-u, --username <username>', 'Lookup by username instead of id')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (id: string | undefined, o: Record<string, string>) => {
      try { output(await getXUser({ id: id || undefined, username: o.username }), o.format as Format); }
      catch (e) { handleError(e); }
    });

  // followers
  xCmd.command('followers <username>').description('Get user followers')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (username: string, o: Record<string, string>) => {
      try { const r = await getXFollowers(username, o.cursor); if (parseInt(o.limit) > 0) r.followers = r.followers.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // following
  xCmd.command('following <username>').description('Get who a user follows')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (username: string, o: Record<string, string>) => {
      try { const r = await getXFollowing(username, o.cursor); if (parseInt(o.limit) > 0) r.following = r.following.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // media
  xCmd.command('media <username>').description('Get user media tweets')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (username: string, o: Record<string, string>) => {
      try { const r = await getXMedia(username, o.cursor); if (parseInt(o.limit) > 0) r.tweets = r.tweets.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // replies (user replies)
  xCmd.command('replies <username>').description('Get user replies')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (username: string, o: Record<string, string>) => {
      try { const r = await getXReplies(username, o.cursor); if (parseInt(o.limit) > 0) r.tweets = r.tweets.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // trends
  xCmd.command('trends').description('Get X trending topics')
    .option('--country <country>', 'Country name', 'UnitedStates')
    .option(fmt, fmtDesc, fmtDef)
    .action(async (o: Record<string, string>) => {
      try { output(await getXTrends(o.country), o.format as Format); }
      catch (e) { handleError(e); }
    });

  // list members
  xCmd.command('list-members <listId>').description('Get members of a list')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (listId: string, o: Record<string, string>) => {
      try { const r = await getXListMembers(listId, o.cursor); if (parseInt(o.limit) > 0) r.members = r.members.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });

  // list timeline
  xCmd.command('list-timeline <listId>').description('Get tweets from a list')
    .option('-l, --limit <n>', 'Max results', '20')
    .option(cursorOpt, cursorDesc)
    .option(fmt, fmtDesc, fmtDef)
    .action(async (listId: string, o: Record<string, string>) => {
      try { const r = await getXListTimeline(listId, o.cursor); if (parseInt(o.limit) > 0) r.tweets = r.tweets.slice(0, parseInt(o.limit)); output(r, o.format as Format); }
      catch (e) { handleError(e); }
    });
}
