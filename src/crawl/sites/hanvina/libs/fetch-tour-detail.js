import * as cheerio from 'cheerio';
import { cleanText, parsePrice } from '../../../../utils.js';

function departureDates($) {
  const seen = new Set();

  return $('select option')
    .map((_, option) => {
      const date = cleanText($(option).attr('value'));
      const key = `${date}-${$(option).attr('data')}`;
      if (!date || seen.has(key)) return null;
      seen.add(key);
      return { date, price: parsePrice($(option).attr('data')) };
    })
    .get()
    .filter(Boolean);
}

function itinerary($) {
  return $('.h2-title-day')
    .map((_, heading) => {
      const box = $(heading).closest('.div-txt-tab');
      return {
        day: cleanText($(heading).text()),
        title: cleanText(box.find('h3').first().text()),
        content: cleanText(box.text())
      };
    })
    .get();
}

export async function fetchTourDetail(client, url) {
  const { data: html } = await client.get(url);
  const $ = cheerio.load(html);

  return {
    tourId: $('input[name="tour_id"]').attr('value'),
    title: cleanText($('h1.h2-detail-tour').text()),
    maxDay: parsePrice($('#max_number_day').attr('value')),
    departureDates: departureDates($),
    itinerary: itinerary($),
    description: cleanText($('#block-detail-tour, #block-booking').text())
  };
}
