import { splitCsv } from '../../../utils.js';
import VietravelCrawler from './index.js';

function parseArgs(argv) {
  const args = {
    pageSize: 40,
    maxPages: 3,
    delayMs: 700,
    keyword: '',
    tags: [],
    filters: [],
    filterJson: '',
    details: false,
    outputDir: 'data'
  };

  const valueFlags = {
    '--page-size': (value) => (args.pageSize = Number(value)),
    '--max-pages': (value) => (args.maxPages = Number(value)),
    '--delay': (value) => (args.delayMs = Number(value)),
    '--keyword': (value) => (args.keyword = value),
    '--from-date': (value) => (args.fromDate = value),
    '--to-date': (value) => (args.toDate = value),
    '--departure-from': (value) => (args.departureFrom = value),
    '--destination-to': (value) => (args.destinationTo = value),
    '--destination-code': (value) => (args.destinationCode = value),
    '--tour-type': (value) => (args.tourType = value),
    '--transport-type': (value) => (args.transportType = value),
    '--trans-type': (value) => (args.transportType = value),
    '--amount-date': (value) => (args.amountDate = value),
    '--tour-line': (value) => (args.tourLine = value),
    '--remain-pax': (value) => (args.remainPax = value),
    '--budget-id': (value) => (args.budgetId = value),
    '--from-price': (value) => (args.fromPrice = value),
    '--to-price': (value) => (args.toPrice = value),
    '--promotion': (value) => (args.promotion = value),
    '--tag': (value) => args.tags.push(value),
    '--tags': (value) => args.tags.push(...splitCsv(value)),
    '--filter': (value) => args.filters.push(value),
    '--filter-json': (value) => (args.filterJson = value),
    '--output-dir': (value) => (args.outputDir = value)
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--details') args.details = true;
    else if (valueFlags[arg] && argv[index + 1]) valueFlags[arg](argv[++index]);
  }

  args.pageSize = Math.min(Math.max(args.pageSize || 40, 1), 80);
  args.maxPages = Math.max(args.maxPages || 1, 1);
  args.delayMs = Math.max(args.delayMs || 0, 0);
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const crawler = new VietravelCrawler();
  const tours = await crawler.crawl(args);
  await crawler.save(args.outputDir, tours);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
