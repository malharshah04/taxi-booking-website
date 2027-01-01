// Everything you are likely to change lives here: fares, cars, places and roads.

// Sample fares in rupees. The first `firstKm` kilometres cost `start`, every kilometre after that costs `perKm`.
export const CARS = {
  economy:  { name: "Economy",  start: 31, firstKm: 1.5, perKm: 21, seats: 4, line: "Small, quick and happy in a narrow lane.", ceiling: "marigold" },
  standard: { name: "Standard", start: 48, firstKm: 1.5, perKm: 30, seats: 4, line: "Air conditioning and room for two suitcases.", ceiling: "peacock" },
  lux:      { name: "Lux",      start: 90, firstKm: 1.5, perKm: 46, seats: 6, line: "Six seats, soft ones, for long roads out of town.", ceiling: "lotus" },
};

// name: [latitude, longitude, label side on a wide screen, label side on a phone]
export const PLACES = {
  "Colaba":        [18.9135, 72.8235, "t", "l"],
  "Marine Drive":  [18.9440, 72.8262, "t", "l"],
  "CSMT":          [18.9398, 72.8378, "b", "r"],
  "Haji Ali":      [18.9810, 72.8170, "t", "l"],
  "Byculla":       [18.9760, 72.8390, "b", "r"],
  "Worli":         [19.0090, 72.8195, "t", "l"],
  "Dadar":         [19.0190, 72.8470, "b", "r"],
  "Bandra":        [19.0560, 72.8310, "t", "l"],
  "BKC":           [19.0650, 72.8600, "t", "r"],
  "Chembur":       [19.0520, 72.9000, "b", "r"],
  "Airport T2":    [19.0980, 72.8740, "b", "r"],
  "Ghatkopar":     [19.0860, 72.9080, "b", "r"],
  "Juhu":          [19.1040, 72.8330, "t", "l"],
  "Andheri":       [19.1200, 72.8480, "t", "r"],
  "Powai":         [19.1230, 72.9060, "b", "r"],
  "Goregaon":      [19.1640, 72.8490, "t", "r"],
  "Mulund":        [19.1720, 72.9470, "b", "l"],
  "Borivali":      [19.2300, 72.8560, "t", "r"],
};

export const ROADS = [
  ["Colaba", "CSMT"], ["Colaba", "Marine Drive"], ["Marine Drive", "CSMT"], ["Marine Drive", "Haji Ali"], ["CSMT", "Byculla"],
  ["Haji Ali", "Byculla"], ["Haji Ali", "Worli"], ["Byculla", "Dadar"], ["Worli", "Dadar"], ["Worli", "Bandra"], ["Dadar", "Bandra"],
  ["Dadar", "Chembur"], ["Bandra", "BKC"], ["BKC", "Chembur"], ["BKC", "Airport T2"], ["Bandra", "Juhu"], ["Juhu", "Andheri"],
  ["Bandra", "Andheri"], ["Airport T2", "Andheri"], ["Airport T2", "Ghatkopar"], ["Chembur", "Ghatkopar"], ["Ghatkopar", "Powai"],
  ["Andheri", "Powai"], ["Andheri", "Goregaon"], ["Goregaon", "Borivali"], ["Powai", "Mulund"], ["Ghatkopar", "Mulund"], ["Goregaon", "Mulund"],
];

// A simple outline of the city, drawn by hand for this page.
export const COAST = [
  [18.892,72.812],[18.908,72.813],[18.920,72.820],[18.932,72.820],[18.944,72.819],[18.952,72.812],[18.950,72.800],[18.943,72.793],[18.955,72.797],
  [18.968,72.803],[18.982,72.808],[18.996,72.811],[19.010,72.811],[19.024,72.812],[19.024,72.822],[19.022,72.833],[19.036,72.837],[19.046,72.833],
  [19.042,72.818],[19.058,72.816],[19.080,72.823],[19.105,72.822],[19.125,72.818],[19.138,72.807],[19.155,72.792],[19.180,72.782],[19.210,72.780],
  [19.238,72.790],[19.262,72.806],[19.276,72.840],[19.276,72.885],[19.262,72.930],[19.235,72.962],[19.200,72.975],[19.165,72.970],[19.130,72.952],
  [19.095,72.940],[19.060,72.940],[19.030,72.938],[19.005,72.922],[19.006,72.900],[19.026,72.886],[19.030,72.872],[19.010,72.866],[18.985,72.861],
  [18.960,72.853],[18.938,72.848],[18.922,72.840],[18.906,72.830],
];

export const SERVICES = [
  ["Around the city", "Short hops and long crossings, at any hour. Tell us both ends and the meter does the rest."],
  ["Out of town", "Lonavala for a day or Goa for a week. One car and one driver for the whole trip."],
  ["Send a parcel", "Papers, keys, a birthday cake. Handed over at the door, not left at the gate."],
  ["Airport runs", "We follow your flight and wait at arrivals with your name on a board."],
];
