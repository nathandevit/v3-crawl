import { splitCsv } from '../../../utils.js';
import HanvinaCrawler from './index.js';

function parseArgs(argv) {
  const args = {
    limit: 100,
    maxPages: 10,
    delayMs: 500,
    keyword: '',
    departureFrom: [],
    locations: [],
    filters: [],
    filterJson: '',
    details: false,
    outputDir: 'data'
  };

  const valueFlags = {
    '--limit': (value) => (args.limit = Number(value)),
    '--max-pages': (value) => (args.maxPages = Number(value)),
    '--delay': (value) => (args.delayMs = Number(value)),
    '--keyword': (value) => (args.keyword = value),
    '--from': (value) => args.departureFrom.push(...splitCsv(value)),
    '--departure-from': (value) => args.departureFrom.push(...splitCsv(value)),
    '--location': (value) => args.locations.push(...splitCsv(value)),
    '--locations': (value) => args.locations.push(...splitCsv(value)),
    '--max-price': (value) => (args.maxPrice = value),
    '--max-day': (value) => (args.maxDay = value),
    '--filter': (value) => args.filters.push(value),
    '--filter-json': (value) => (args.filterJson = value),
    '--output-dir': (value) => (args.outputDir = value)
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--details') args.details = true;
    else if (valueFlags[arg] && argv[index + 1]) valueFlags[arg](argv[++index]);
  }

  args.limit = Math.max(args.limit || 100, 1);
  args.maxPages = Math.max(args.maxPages || 1, 1);
  args.delayMs = Math.max(args.delayMs || 0, 0);
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const crawler = new HanvinaCrawler();
  const tours = await crawler.crawl(args);
  await crawler.save(args.outputDir, tours);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
