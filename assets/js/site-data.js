/* Site details and portfolio entries. */

window.SITE = {
  name: "Tedrick Babayanarv",

  showPlaceholders: false,

  email: "tedrick.babayanarv@mail.utoronto.ca",

  linkedin: "https://www.linkedin.com/in/tedrick-babayanarv/",

  links: [],

  resume: {
    available: false,
    file: "assets/docs/resume/Tedrick-Babayanarv-Resume.pdf",
    updated: ""
  }
};

window.ENTRIES = [
  {
    id: "steel-building",
    number: "01",
    published: true,
    title: "Multi-Storey Steel Building Design",
    context: "CIV312 — Steel and Timber Design",
    year: "Third Year — Fall 2026",
    type: "Collaborative Structural Design",
    url: "projects/steel-building.html",
    cover: "assets/img/projects/steel-building/model-geometry-plot.png",
    coverAlt: "Three-dimensional model of the two-storey steel building: columns, beams, braces and roof trusses",
    coverContain: true,
    summary: "Two-storey structural steel building with gravity framing, a moment-resisting frame and a concentrically braced frame, designed to CSA S16-24 with NBC 2020 load combinations.",
    facts: ["Truss redesign", "Member design", "ETABS verification", "Brace connection C3"]
  },
  {
    id: "survey-camp",
    number: "02",
    published: true,
    title: "Engineering Survey Camp",
    context: "CME358 — Civil and Mineral Practicals",
    year: "Third Year — Summer 2026",
    type: "Practical Engineering Fieldwork",
    url: "projects/survey-camp.html",
    cover: "assets/img/projects/survey-camp/cover.jpg",
    coverAlt: "Murals of a surveyor and a miner on the bunkhouse beams at Survey Camp, Gull Lake, Ontario",
    summary: "Eleven days of practical fieldwork at Gull Lake, Ontario: a total-station topographic survey of Yellow Cliff and highway curve surveying, each developed into a scaled engineering drawing.",
    facts: ["Topographic Mapping — Yellow Cliff", "Highway Curve Surveying", "Total stations"]
  }
];
