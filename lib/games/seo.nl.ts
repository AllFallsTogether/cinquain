import type { GameId } from "./types";

/** Nederlandse versie van de redactionele inhoud van de pagina's /jeux/[spel] (zie seo.ts). */
export const GAME_SEO_NL: Record<GameId, { title: string; intro: string; scoring: string; keywords: string; tips: string[] }> = {
  boussole: {
    title: "Kompas — het dagelijkse spel voor richtingsgevoel",
    intro: "Richt vanuit een stad een naald op een andere. Klinkt makkelijk, tot je bedenkt dat de aarde rond is: de kortste route van Parijs naar Los Angeles vertrekt naar het noordwesten en vliegt over Groenland, niet pal westwaarts over de Atlantische Oceaan. Kompas traint de wereldbol in je hoofd, die platte kaarten ongemerkt vervormen.",
    scoring: "100 punten binnen 2° van de echte koers langs de grootcirkel, daarna daalt de score geleidelijk tot 0 bij 90° afwijking. Drie rondes: een opwarmer, een verre vlucht en een valstrik.",
    keywords: "aardrijkskundespel, kompasspel, koersquiz, dagelijkse aardrijkskundepuzzel",
    tips: ["Stel je de steden voor op een wereldbol, niet op een kaart.", "Lange oost-westreizen op het noordelijk halfrond buigen af naar de pool.", "Gebruik de knoppen ±1° voor de laatste bijstelling."],
  },
  globe: {
    title: "Globe — vind de stad op een 3D-aarde",
    intro: "Een stadsnaam en een lege, draaiende wereldbol zonder grenzen of namen. Draai, zoom in en prik je speld zo dicht mogelijk. Een zuivere test van hoe goed je de wereldkaart echt kent.",
    scoring: "100 punten binnen 75 km, 0 voorbij 2.000 km, met een vloeiende curve daartussen.",
    keywords: "kaartspel, vind de stad, wereldbolquiz, geolocatiespel",
    tips: ["Zoek eerst de kust of de rivier waaraan de stad ligt.", "Zoom in voor je de speld prikt.", "Met het toetsenbord: de pijltjes draaien, Enter prikt de speld onder het vizier."],
  },
  nuee: {
    title: "Zwerm — schat een menigte in twee seconden",
    intro: "Een wolk stippen flitst twee seconden op, één keer. Geen tijd om te tellen: je ‘getalgevoel’ moet het werk doen. Zwerm meet de intuïtie die we elke dag gebruiken om een wachtrij, een menigte of een handvol muntstukken in te schatten.",
    scoring: "De fout wordt als verhouding gemeten: het dubbele of de helft raden kost evenveel. 0 punten voorbij ×2,5.",
    keywords: "schattingsspel, getalgevoel, waarnemingstest, hoeveel stippen",
    tips: ["Kijk naar de dichtheid, niet naar de afzonderlijke stippen.", "Verdeel het beeld in gedachten in vier en schat één kwart.", "Grote zwermen worden vaak onderschat."],
  },
  prisme: {
    title: "Prisma — onthoud een kleur en maak ze opnieuw",
    intro: "Een kleur verschijnt enkele seconden. Maak ze daarna uit je geheugen opnieuw met een tintstrook en een kleurvlak. Kleurgeheugen is berucht onbetrouwbaar: we schuiven op naar ‘typische’ tinten, en Prisma toont precies hoe ver.",
    scoring: "Het verschil wordt gemeten met CIEDE2000, het standaardmodel voor menselijke kleurwaarneming. Een bijna onzichtbaar verschil levert 100 op.",
    keywords: "kleurgeheugenspel, kleuren matchen, tinttest",
    tips: ["Geef de kleur in gedachten een naam (‘stoffig petrolblauw’).", "Stel eerst de tint in, daarna helderheid en verzadiging.", "Toetsenbord: de tintstrook en het kleurvlak zijn schuifregelaars met de pijltjestoetsen."],
  },
  diapason: {
    title: "Stemvork — vind een toonhoogte op het gehoor",
    intro: "Luister naar een toon en zoek hem dan terug op een schuifregelaar. Geen muziektheorie nodig: alleen je oor. Drie rondes: een zuivere toon, een rijkere klankkleur en een heel korte noot.",
    scoring: "Gemeten in cent (een halve toon = 100 cent): 100 binnen ±15 cent, 0 voorbij 400.",
    keywords: "toonhoogtespel, gehoortraining, absoluut gehoor test",
    tips: ["Neurie de noot voor je de schuifregelaar beweegt.", "Gebruik een koptelefoon in een stille ruimte.", "Stel fijn af met de pijltjestoetsen."],
  },
  frise: {
    title: "Tijdlijn — zet vijf gebeurtenissen in volgorde",
    intro: "Vijf momenten uit geschiedenis, wetenschap en cultuur, door elkaar geschud. Sleep ze in chronologische volgorde. Sommige liggen eeuwen uit elkaar, andere maar een paar jaar — en die doen pijn.",
    scoring: "10 punten per paar gebeurtenissen in de juiste volgorde (10 paren, 100 punten).",
    keywords: "tijdlijnspel, geschiedenisquiz, chronologiespel",
    tips: ["Veranker de gebeurtenis waarvan je zeker bent en plaats de andere eromheen.", "Bedenk wat er eerst moest bestaan.", "Gebruik de knoppen Omhoog/Omlaag als slepen lastig is."],
  },
  millesime: {
    title: "Jaartal — raad het jaar",
    intro: "Eén gebeurtenis, één schuifregelaar, één jaar om te vinden. Van de oudheid tot het vorige decennium stelt Jaartal de eenvoudigste vraag uit de geschiedenis: wanneer?",
    scoring: "De marge volgt het tijdperk: ongeveer een jaar voor de recente geschiedenis, ongeveer een eeuw voor de oudheid.",
    keywords: "raad het jaar, geschiedenisquiz met jaartallen",
    tips: ["Plaats de gebeurtenis ten opzichte van iets wat je zeker weet.", "De pijltjestoetsen verschuiven het jaar één voor één."],
  },
  echelle: {
    title: "Schaal — schat grootheden uit de echte wereld",
    intro: "Hoe hoog? Hoe zwaar? Hoeveel? Schaal vraagt één getal op een logaritmische schuifregelaar, waar tien keer ernaast het echte gevaar is. Een spel over grootteordes, met bronnen na elk antwoord.",
    scoring: "De fout wordt als verhouding gemeten. 0 punten voorbij ×10.",
    keywords: "schattingsquiz, grootteordespel, getallenspel",
    tips: ["Zoek eerst de juiste grootteorde en verfijn daarna.", "Vergelijk met een grootheid die je kent (een bus, een liter, een stad)."],
  },
  duel: {
    title: "Duel — wat is groter, en met hoeveel?",
    intro: "Twee vragen, elk met een verborgen getal: de hoogte van een toren, de bevolking van een land, de snelheid van een dier. Kies de grootste en zeg met hoeveel. De winnaar aanwijzen is makkelijk; het verschil inschatten veel moeilijker.",
    scoring: "De helft van de punten voor de juiste kant, de rest voor het juiste verschil, met gedeeltelijke punten voor een naburig verschil.",
    keywords: "vergelijkingsspel, hoger of lager, wat is groter quiz",
    tips: ["Vertrouw voor de kant op je eerste ingeving; denk langer na over de factor."],
  },
  mosaique: {
    title: "Mozaïek — onthoud de verlichte vakjes",
    intro: "Een rooster licht enkele seconden op en wordt dan donker. Tik dezelfde vakjes opnieuw aan. Visueel werkgeheugen, het soort dat je helpt onthouden waar je je sleutels liet liggen.",
    scoring: "Juiste vakjes min foute vakjes, gedeeld door het aantal verlichte vakjes.",
    keywords: "geheugenspel, visuele geheugentest, patroongeheugen",
    tips: ["Zoek vormen: een hoek, een lijn, een letter.", "Elk fout vakje schrapt een juist vakje, dus gok niet zomaar."],
  },
  echo: {
    title: "Echo — herhaal de reeks",
    intro: "Vijf toetsen lichten op en zingen na elkaar. Speel de reeks na. Elke ronde is langer dan de vorige. Beeld en geluid samen maken de reeks makkelijker te onthouden — of net moeilijker, als ze in je hoofd niet samenvallen.",
    scoring: "100 voor de exacte reeks; anders de langste reeks noten in de juiste volgorde, min een kleine straf.",
    keywords: "reeksgeheugenspel, simon online, geheugenspanne test",
    tips: ["Groepeer de noten per twee of drie.", "Speelbaar met het toetsenbord: Tab naar een toets, Enter om ze te spelen."],
  },
};
