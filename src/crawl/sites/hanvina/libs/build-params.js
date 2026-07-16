import { appendParam, applyParamFilter, parseJsonOption } from '../../../../utils.js';

export function buildParams(args, page) {
  const params = new URLSearchParams({ page: String(page), limit: String(args.limit) });

  if (args.keyword) params.set('key', args.keyword);
  if (args.maxPrice) params.set('price', String(args.maxPrice));
  if (args.maxDay) params.set('day', String(args.maxDay));

  args.departureFrom.forEach((value) => params.append('location_start[]', value));
  args.locations.forEach((value) => params.append('locations[]', value));
  Object.entries(parseJsonOption(args.filterJson, '--filter-json')).forEach(([key, value]) =>
    appendParam(params, key, value)
  );
  args.filters.forEach((filter) => applyParamFilter(params, filter));

  return params;
}
