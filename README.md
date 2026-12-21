# @aiapikey/cli

> Public data API CLI & SDK for X / Twitter. Fetch timelines, user profiles, tweets, threads, followers, lists, and trends — all with one API key.

## Install

```bash
npm install -g @aiapikey/cli
```

## Quick Start

```bash
# Authenticate
aiapikey login --key ua_live_xxxxxxxxxxxx

# Get user timeline
aiapikey x timeline elonmusk
aiapikey x timeline elonmusk --format table

# Get user info
aiapikey x user --username elonmusk
aiapikey x followers elonmusk --limit 10

# Get a tweet + its thread
aiapikey x tweet 1840123456789
aiapikey x thread 1840123456789

# Trending topics
aiapikey x trends --country UnitedStates
```

## Commands

### X / Twitter

| Command | Description |
|---|---|
| `x timeline <username>` | Get a user's timeline |
| `x tweet <id>` | Get a single tweet by ID |
| `x tweet-replies <id>` | Get replies to a tweet |
| `x retweets <id>` | Get who retweeted a tweet |
| `x thread <id>` | Get a tweet thread |
| `x user <id>` or `x user --username <name>` | Get user profile by ID or username |
| `x followers <username>` | Get a user's followers |
| `x following <username>` | Get who a user follows |
| `x media <username>` | Get a user's media tweets |
| `x replies <username>` | Get a user's replies |
| `x trends [--country <name>]` | Get trending topics |
| `x list-members <listId>` | Get members of a list |
| `x list-timeline <listId>` | Get tweets from a list |
| `x search <query> [--type Top\|Latest]` | Search tweets (`Top` or `Latest`; 0 credits if empty) |

### Other

| Command | Description |
|---|---|
| `login [--key <key>]` | Save your API key |
| `docs` | Print command reference |

## Options

All commands support:

| Flag | Description |
|---|---|
| `-f, --format <format>` | Output format: `json` (default), `table`, `csv`, `markdown` |
| `-l, --limit <n>` | Limit number of results |
| `-k, --key <key>` | Override API key (global flag) |

## Output Formats

**json** (default) — structured data, ideal for piping:

```bash
aiapikey x timeline elonmusk --format json | jq '.tweets[0].text'
```

**table** — human-readable terminal output:

```bash
aiapikey x timeline elonmusk --format table
```

**csv** — for spreadsheets:

```bash
aiapikey x followers elonmusk --format csv > followers.csv
```

**markdown** — for docs and AI consumption:

```bash
aiapikey x trends --format markdown
```

## Use as SDK

```typescript
import { getXTimeline, getXUser } from '@aiapikey/cli';

// Get timeline
const results = await getXTimeline('elonmusk');
console.log(results.tweets[0].text);

// Get user by username
const user = await getXUser({ username: 'elonmusk' });
console.log(user.followers);
```

## Pricing

Pay per returned result. See [aiapikey.ai/pricing](https://aiapikey.ai/pricing) for details.

Get your API key at [aiapikey.ai/dashboard](https://aiapikey.ai/dashboard).

## Links

- [Status](https://aiapikey.ai/status)
- [API Documentation](https://aiapikey.ai/docs)
- [Pricing](https://aiapikey.ai/pricing)
- [Dashboard](https://aiapikey.ai/dashboard)
- [llms.txt](https://aiapikey.ai/llms.txt) — AI-friendly API reference
