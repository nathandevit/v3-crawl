# Travel Tour Crawlers

Node.js crawler dung `axios` de lay du lieu tour tu:

- Vietravel: `https://travel.com.vn/`
- Hanvina: `https://hanvinatravel.vn/`

Ket qua chi luu file JSON

## Cai Dat

```bash
npm install
```

## Lenh Chay

Lay tour Hanvina:

```bash
npm run crawl:hanvina
```

Lay tour Vietravel:

```bash
npm run crawl:vietravel
```


## Lay Toan Bo Du Lieu

Hanvina:

```bash
npm run crawl:hanvina -- --limit 100 --max-pages 100
```

Hanvina kem trang chi tiet:

```bash
npm run crawl:hanvina -- --limit 100 --max-pages 100 --details
```

Vietravel:

```bash
npm run crawl:vietravel -- --page-size 80 --max-pages 100
```

Vietravel kem API chi tiet:

```bash
npm run crawl:vietravel -- --page-size 80 --max-pages 100 --details
```

Neu website het du lieu truoc `max-pages`, crawler se tu dung.


Vai tro tung file:

- `cli.js`: doc tham so tu command line.
- `index.js`: tao axios client, goi API/page, dieu phoi crawl va save JSON.
- `libs/build-params.js`: build query params cho Hanvina.
- `libs/parse-tour-cards.js`: parse danh sach tour Hanvina.
- `libs/fetch-tour-detail.js`: lay chi tiet tour Hanvina.
- `libs/build-payload.js`: build body filter cho API Vietravel.
- `libs/normalize-tour.js`: chon cac field chinh tu response Vietravel.
- `libs/token.js`: tu lay token va client id Vietravel tu frontend.
- `utils.js`: helper chung nhu clean text, parse price, save JSON, bo field rong.

## Du Lieu Lay Ve

Hanvina danh sach tour:

```js
{
  title,
  url,
  departureFrom,
  duration,
  priceText,
  price
}
```

Hanvina neu chay `--details` se co them:

```js
{
  detail: {
    tourId,
    title,
    maxDay,
    departureDates,
    itinerary,
    description
  }
}
```

Vietravel danh sach tour:

```js
{
  pageId,
  tourId,
  tourCode,
  title,
  url,
  duration,
  transport,
  departureDate,
  endDate,
  price,
  destinations,
  rating,
  departureOptions
}
```

Vietravel neu chay `--details` se co them field `detail` lay tu API chi tiet.

## Tham So Hanvina

```bash
npm run crawl:hanvina -- --limit 100 --max-pages 10
npm run crawl:hanvina -- --keyword "thuong hai"
npm run crawl:hanvina -- --from "Ha Noi"
npm run crawl:hanvina -- --locations "36,37"
npm run crawl:hanvina -- --max-price 20000000 --max-day 6
npm run crawl:hanvina -- --details
```

Tham so chinh:

- `--limit`: so tour moi request.
- `--max-pages`: so trang toi da can crawl.
- `--keyword`: tu khoa tim kiem.
- `--from`, `--departure-from`: diem khoi hanh.
- `--location`, `--locations`: id diem den, co the truyen nhieu gia tri cach nhau bang dau phay.
- `--max-price`: gia toi da.
- `--max-day`: so ngay toi da.
- `--details`: vao tung trang chi tiet tour.
- `--delay`: thoi gian nghi giua request, don vi milliseconds.
- `--output-dir`: thu muc luu JSON.
- `--filter`: them query param tuy y dang `key=value`.
- `--filter-json`: them nhieu query param bang JSON.

## Tham So Vietravel

```bash
npm run crawl:vietravel -- --page-size 80 --max-pages 10
npm run crawl:vietravel -- --keyword "nhat ban"
npm run crawl:vietravel -- --departure-from 5 --tour-type 2
npm run crawl:vietravel -- --from-date 2026-08-01 --to-date 2026-08-31
npm run crawl:vietravel -- --from-price 10000000 --to-price 30000000
npm run crawl:vietravel -- --details
```

Tham so chinh:

- `--page-size`: so tour moi page, toi da 80.
- `--max-pages`: so page toi da can crawl.
- `--keyword`: tu khoa tim kiem.
- `--from-date`, `--to-date`: ngay khoi hanh.
- `--departure-from`: id diem khoi hanh.
- `--destination-to`: id diem den.
- `--destination-code`: code diem den.
- `--tour-type`: loai tour.
- `--transport-type`, `--trans-type`: loai phuong tien.
- `--amount-date`: so ngay.
- `--tour-line`: dong tour.
- `--remain-pax`: so cho con.
- `--budget-id`: filter ngan sach.
- `--from-price`, `--to-price`: khoang gia.
- `--promotion`: filter uu dai.
- `--tag`, `--tags`: tag.
- `--details`: goi them API chi tiet tour.
- `--delay`: thoi gian nghi giua request, don vi milliseconds.
- `--output-dir`: thu muc luu JSON.
- `--filter`: them payload tuy y dang `key=value`.
- `--filter-json`: them payload tuy y bang JSON.

## API Dang Dung

Hanvina:

```text
GET https://hanvinatravel.vn/filter-tour
GET https://hanvinatravel.vn/chi-tiet-tour/...   # khi dung --details
```

Vietravel:

```text
POST https://api2.travel.com.vn/core/tour/search-tour-file-filter
GET  https://api2.travel.com.vn/core/tour/get-tour-file-info?pageId=...
```

Vietravel can `Authorization` va `ClientId`. Crawler tu doc trang `/tours`, quet file frontend chunk JS, lay token public va client id truoc khi goi API. Khong can nhap token thu cong.

## Ghi Chu

- JSON output duoc clean truoc khi luu: field `null`, rong, array rong va object rong se bi bo.
- Tren PowerShell, `--filter key=value` de dung hon `--filter-json` vi JSON co the bi mat dau ngoac kep khi di qua `npm run`.
