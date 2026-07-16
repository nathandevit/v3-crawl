function departureOptions(tour) {
  return tour.listDepartureDate.flatMap((dateItem) =>
    dateItem.tours.map((item) => ({
      date: dateItem.date,
      tourId: item.tourId,
      tourCode: item.tourCode,
      departureDate: item.departureDate,
      endDate: item.endDate,
      price: item.salePrice
    }))
  );
}

export function normalizeTour(tour) {
  return {
    pageId: tour.pageId,
    tourId: tour.tourId,
    tourCode: tour.tourCode,
    title: tour.pageTitle,
    url: tour.linkShare,
    duration: tour.dayStayText,
    transport: tour.transportName,
    departureDate: tour.departureDate,
    endDate: tour.endDate,
    price: tour.priceFinal,
    destinations: tour.listDestination,
    rating: tour.rating,
    departureOptions: departureOptions(tour)
  };
}
