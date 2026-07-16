import axios from 'axios';
import { saveJson, sleep } from '../../../utils.js';
import { buildParams } from './libs/build-params.js';
import { fetchTourDetail } from './libs/fetch-tour-detail.js';
import { parseTourCards } from './libs/parse-tour-cards.js';

export const HANVINA_URL = 'https://hanvinatravel.vn';

export class HanvinaCrawler {
  constructor() {
    this.client = axios.create({
      baseURL: HANVINA_URL,
      timeout: 30000
    });
  }

  async fetchPage(page, args) {
    const { data } = await this.client.get('/filter-tour', { params: buildParams(args, page) });
    return { rows: data.rows, count: Number(data.count) };
  }

  async crawl(args) {
    const tours = [];
    const seenUrls = new Set();

    for (let page = 1; page <= args.maxPages; page += 1) {
      const result = await this.fetchPage(page, args);
      const pageTours = parseTourCards(result.rows);
      console.log(`Fetched page ${page}: ${pageTours.length} tours`);

      for (const tour of pageTours) {
        if (seenUrls.has(tour.url)) {
          continue;
        }
        seenUrls.add(tour.url);

        if (args.details) {
          tour.detail = await fetchTourDetail(this.client, tour.url);
          if (args.delayMs > 0) {
            await sleep(args.delayMs);
          }
            
        }

        tours.push(tour);
      }

      if (!pageTours.length || pageTours.length < args.limit) {
        break;
      }
    }

    return tours;
  }

  save(outputDir, tours) {
    return saveJson(outputDir, 'hanvina-tours', tours);
  }
}

export default HanvinaCrawler;
