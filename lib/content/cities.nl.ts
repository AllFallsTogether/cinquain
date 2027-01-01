import { CITIES_EN } from "./cities.en";

/** Nederlandse namen van de steden die anders heten dan in het Engels (de rest behoudt de Engelse naam). */
const CITY_NL: Record<string, string> = {
  londres: "Londen", lisbonne: "Lissabon", rome: "Rome", varsovie: "Warschau", athenes: "Athene", reykjavik: "Reykjavik",
  kyiv: "Kyiv", moscou: "Moskou", "le-caire": "Caïro", alger: "Algiers", "addis-abeba": "Addis Abeba", "le-cap": "Kaapstad",
  riyad: "Riyad", teheran: "Teheran", "new-delhi": "New Delhi", katmandou: "Kathmandu", lhassa: "Lhasa", "oulan-bator": "Ulaanbaatar",
  singapour: "Singapore", manille: "Manilla", pekin: "Peking", mexico: "Mexico-Stad", "la-havane": "Havana", panama: "Panama-Stad",
  "sao-paulo": "São Paulo", bruxelles: "Brussel", vienne: "Wenen", prague: "Praag", edimbourg: "Edinburgh", copenhague: "Kopenhagen",
  bucarest: "Boekarest", zurich: "Zürich", barcelone: "Barcelona", naples: "Napels", seville: "Sevilla", strasbourg: "Straatsburg",
  marrakech: "Marrakesh", tombouctou: "Timboektoe", beyrouth: "Beiroet", bagdad: "Bagdad", "ho-chi-minh": "Ho Chi Minhstad",
  samarcande: "Samarkand", novossibirsk: "Novosibirsk", "nouvelle-orleans": "New Orleans", quebec: "Quebec", anvers: "Antwerpen",
  liege: "Luik", gand: "Gent", "saint-denis-reunion": "Saint-Denis",
};

/** Landen, van de Engelse naam naar de Nederlandse. */
const COUNTRY_NL: Record<string, string> = {
  France: "Frankrijk", "United Kingdom": "Verenigd Koninkrijk", Spain: "Spanje", Italy: "Italië", Germany: "Duitsland", Poland: "Polen",
  Greece: "Griekenland", Norway: "Noorwegen", Sweden: "Zweden", Finland: "Finland", Iceland: "IJsland", Ukraine: "Oekraïne",
  Russia: "Rusland", "Türkiye": "Turkije", Egypt: "Egypte", Morocco: "Marokko", Algeria: "Algerije", Tunisia: "Tunesië",
  Senegal: "Senegal", Nigeria: "Nigeria", "DR Congo": "DR Congo", Ethiopia: "Ethiopië", Kenya: "Kenia", "South Africa": "Zuid-Afrika",
  Madagascar: "Madagaskar", "Réunion": "Réunion", "United Arab Emirates": "Verenigde Arabische Emiraten", "Saudi Arabia": "Saoedi-Arabië",
  Iran: "Iran", India: "India", Nepal: "Nepal", "China (Tibet)": "China (Tibet)", Mongolia: "Mongolië", Thailand: "Thailand",
  Singapore: "Singapore", Indonesia: "Indonesië", Philippines: "Filipijnen", China: "China", "South Korea": "Zuid-Korea", Japan: "Japan",
  Australia: "Australië", "New Zealand": "Nieuw-Zeeland", "New Caledonia": "Nieuw-Caledonië", "French Polynesia": "Frans-Polynesië",
  "United States": "Verenigde Staten", Canada: "Canada", Mexico: "Mexico", Cuba: "Cuba", Martinique: "Martinique", Panama: "Panama",
  Colombia: "Colombia", Ecuador: "Ecuador", "French Guiana": "Frans-Guyana", Peru: "Peru", Brazil: "Brazilië", Argentina: "Argentinië",
  Chile: "Chili", Greenland: "Groenland", Belgium: "België", Netherlands: "Nederland", Austria: "Oostenrijk", Czechia: "Tsjechië",
  Hungary: "Hongarije", Ireland: "Ierland", Denmark: "Denemarken", Romania: "Roemenië", Switzerland: "Zwitserland", Ghana: "Ghana",
  "Côte d'Ivoire": "Ivoorkust", Angola: "Angola", Tanzania: "Tanzania", Sudan: "Soedan", Mali: "Mali", Lebanon: "Libanon", Iraq: "Irak",
  Qatar: "Qatar", Pakistan: "Pakistan", Bangladesh: "Bangladesh", "Sri Lanka": "Sri Lanka", Vietnam: "Vietnam", Malaysia: "Maleisië",
  Taiwan: "Taiwan", Uzbekistan: "Oezbekistan", Venezuela: "Venezuela", Bolivia: "Bolivia", Uruguay: "Uruguay", Guadeloupe: "Guadeloupe",
  "Svalbard, Norway": "Spitsbergen, Noorwegen",
};

/** [stad, land] in het Nederlands, of undefined als de stad niet in de ingebouwde bank zit. */
export function cityNl(id: string): [string, string] | undefined {
  const en = CITIES_EN[id];
  if (!en) return undefined;
  return [CITY_NL[id] ?? en[0], COUNTRY_NL[en[1]] ?? en[1]];
}
