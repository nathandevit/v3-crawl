import * as cheerio from 'cheerio';
import { absoluteUrl, cleanText, parsePrice } from '../../../../utils.js';

const BASE_URL = 'https://hanvinatravel.vn';

export function parseTourCards(html) {
  const $ = cheerio.load(html);

  return $('.tour-item')
    .map((_, element) => {
      const card = $(element);
      const link = card.find('a[href*="/chi-tiet-tour/"]').first();
      const url = absoluteUrl(link.attr('href'), BASE_URL);
      const title = cleanText(card.find('h3.title-tour').text());
      const priceText = cleanText(card.find('.price-new').text());
      return {
        title,
        url,
        departureFrom: cleanText(card.find('.p-fly').text()).replace(/^.*?:/, '').trim(),
        duration: cleanText(card.find('.p-day').text()),
        priceText,
        price: parsePrice(priceText)
      };
    })
    .get()
    .filter(Boolean);
}
