import { createInterface } from 'node:readline';
import { saveConfig } from '../lib/config.js';

export function loginCommand(program: CommandLike) {
  program
    .command('login')
    .description('Authenticate with your API key')
    .option('-k, --key <key>', 'API key (skip interactive prompt)')
    .action(async (opts: { key?: string }) => {
      let apiKey = opts.key;

      if (!apiKey) {
        const rl = createInterface({ input: process.stdin, output: process.stdout });
        apiKey = await new Promise<string>((resolve) => {
          rl.question('Enter your API key (ua_live_...): ', (answer) => {
            rl.close();
            resolve(answer.trim());
          });
        });
      }

      if (!apiKey) {
        console.error('No API key provided.');
        process.exit(1);
      }

      saveConfig({ apiKey });
      console.log('✓ API key saved to ~/.aiapikey/config.json');
    });
}

interface CommandLike {
  command(name: string): CommandItem;
}

interface CommandItem {
  description(d: string): CommandItem;
  option(flags: string, desc: string): CommandItem;
  action(fn: (opts: Record<string, unknown>) => void | Promise<void>): CommandItem;
}
