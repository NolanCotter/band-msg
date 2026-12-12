import { appendFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Emit counts only. Report messages and usernames must stay in Convex.
export function summarize(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid report list');
  const counts = {pending: 0, reviewed: 0, resolved: 0, other: 0};
  for (const row of rows) {
    const status = row.status ?? 'pending';
    counts[Object.hasOwn(counts, status) ? status : 'other']++;
  }
  return ['## Report queue', '', '| Status | Count |', '|---|---:|',
    ...Object.entries(counts).map(([status, n]) => `| ${status} | ${n} |`), ''].join('\n');
}

export async function fetchSummary(url, token, request = fetch) {
  if (!url || !token) throw new Error('Configure CONVEX_URL and CONVEX_ADMIN_TOKEN');
  const endpoint = new URL('/api/query', url);
  if (endpoint.protocol !== 'https:') throw new Error('HTTPS required');
  const response = await request(endpoint, {
    method: 'POST', redirect: 'error',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({path: 'users:reportStatuses', args: {sessionToken: token}, format: 'json'})
  });
  if (!response.ok) throw new Error(`Convex HTTP ${response.status}`);
  const result = await response.json();
  if (result.status !== 'success') throw new Error('Report query failed. Check deployment and admin session.');
  return summarize(result.value);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const summary = await fetchSummary(process.env.CONVEX_URL, process.env.CONVEX_ADMIN_TOKEN);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
    else writeFileSync('REPORT-SUMMARY.md', summary);
  } catch {
    console.error('Could not retrieve report counts. Check configuration and admin session.');
    process.exitCode = 1;
  }
}
