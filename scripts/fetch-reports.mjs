// Compatibility entry point for the original command.
import { fetchSummary } from './fetch-reports.js';
import { writeFileSync } from 'node:fs';

const summary = await fetchSummary(process.env.CONVEX_URL, process.env.CONVEX_ADMIN_TOKEN);
writeFileSync('REPORT-SUMMARY.md', summary);
