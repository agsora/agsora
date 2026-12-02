const path = require('node:path');
const release = process.env.AGSORA_RELEASE;
if (!release || !/^\/var\/www\/agsora\/apps\/agsora\/releases\/[a-f0-9]{40}$/.test(release)) {
  throw new Error('AGSORA_RELEASE must be an immutable release directory');
}
module.exports = { apps: [{
  name: 'agsora-web', cwd: release,
  script: path.join(release, 'node_modules/next/dist/bin/next'),
  args: 'start --hostname localhost --port 3000',
  interpreter: '/usr/bin/node', node_args: '--max-old-space-size=512',
  instances: 1, exec_mode: 'fork', autorestart: true,
  max_memory_restart: '640M', min_uptime: '10s', max_restarts: 10,
  exp_backoff_restart_delay: 1000, kill_timeout: 10000,
  time: true, merge_logs: true,
  out_file: '/var/www/agsora/apps/agsora/shared/logs/web-out.log',
  error_file: '/var/www/agsora/apps/agsora/shared/logs/web-error.log',
  env: { NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' },
}] };
