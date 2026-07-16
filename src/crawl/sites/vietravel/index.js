import axios from 'axios';
import { saveJson, sleep, USER_AGENT } from '../../../utils.js';
import { buildPayload } from './libs/build-payload.js';
import { normalizeTour } from './libs/normalize-tour.js';
import { discoverAuth } from './libs/token.js';

export const VIETRAVEL_API_URL = 'https://api2.travel.com.vn';

export class VietravelCrawler {
  constructor() {
    this.client = axios.create({
      baseURL: VIETRAVEL_API_URL,
      timeout: 30000,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT
      }
    });
  }

  async init() {
    const auth = await discoverAuth();
    this.client.defaults.headers.common.Authorization = `Bearer ${auth.token}`;
    this.client.defaults.headers.common.ClientId = auth.clientId;
    console.log('Auto-detected Vietravel token and client id');
  }

  async fetchPage(page, args, payload) {
    const { data } = await this.client.post(
      `/core/tour/search-tour-file-filter?page=${page}&pageSize=${args.pageSize}`,
      payload
    );

    if (data?.status !== 1) {
      throw new Error(`Vietravel API error: ${data?.message}`);
    }

    const response = data.response;
    return {
      tours: response.listTour,
      totalPage: data.totalPage,
      totalRecord: data.totalRecord
    };
  }

  async fetchDetail(pageId) {
    const { data } = await this.client.get(`/core/tour/get-tour-file-info?pageId=${pageId}`);
    if (data?.status !== 1) {
      throw new Error(`Vietravel detail API error: ${data?.message}`);
    }
    return data.response;
  }

  async crawl(args) {
    await this.init();

    const payload = buildPayload(args);
    const tours = [];

    for (let page = 1; page <= args.maxPages; page += 1) {
      const result = await this.fetchPage(page, args, payload);
      const pageTours = result.tours.map(normalizeTour);
      console.log(`Fetched page ${page}: ${pageTours.length} tours`);

      for (const tour of pageTours) {
        if (args.details && tour.pageId) tour.detail = await this.fetchDetail(tour.pageId);
        tours.push(tour);
        if (args.details && args.delayMs > 0) {
          await sleep(Math.min(args.delayMs, 500));
        }
      }

      if (!pageTours.length || (result.totalPage && page >= result.totalPage)) {
        break;
      }
    }

    return tours;
  }

  save(outputDir, tours) {
    return saveJson(outputDir, 'vietravel-tours', tours);
  }
}

export default VietravelCrawler;
