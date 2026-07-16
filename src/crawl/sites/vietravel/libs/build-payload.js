import { applyObjectFilter, coerce, parseJsonOption } from '../../../../utils.js';

export function buildPayload(args) {
  const payload = parseJsonOption(args.filterJson, '--filter-json');
  const fields = {
    fromDate: args.fromDate,
    toDate: args.toDate,
    destinationCode: args.destinationCode,
    departureFrom: coerce(args.departureFrom),
    destinationTo: coerce(args.destinationTo),
    transTypeId: coerce(args.transportType),
    amountDate: coerce(args.amountDate),
    tourType: coerce(args.tourType),
    tourLine: coerce(args.tourLine),
    remainPax: coerce(args.remainPax),
    budgetId: coerce(args.budgetId),
    fromPrice: coerce(args.fromPrice),
    toPrice: coerce(args.toPrice),
    promotion: coerce(args.promotion)
  };

  Object.entries(fields).forEach(([key, value]) => value !== undefined && (payload[key] = value));
  if (args.keyword) Object.assign(payload, { keyword: args.keyword, keywords: args.keyword, text: args.keyword });
  if (args.tags.length) payload.tags = args.tags;
  args.filters.forEach((filter) => applyObjectFilter(payload, filter));

  return payload;
}
