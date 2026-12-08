/*
 * Shared site copy. Pages import this so names, dates, and project
 * facts stay the same everywhere.
 */

export const profile = {
  legalName: "Jude Anandaraj",
  studio: "JGR",
  role: "Game programmer",
  location: "Toronto, ON",
  phone: "437-249-1217",
  phoneHref: "tel:+14372491217",
  email: "gerryn.017@gmail.com",
  emailHref: "mailto:gerryn.017@gmail.com",
  resumePath: "/resume/Jude_Anandaraj_Resume.pdf",
  livePortfolio: "https://jude-anandaraj.github.io/",
};

export const missionStatement =
  "Build playable work: clear movement, honest feedback, and levels that still hold when the timer is running.";

export const aboutParagraph =
  "I am Jude Anandaraj, a Game Programming student at Centennial College in Toronto. I write gameplay in Unity and C#, model assets in Blender, and I am looking for a Winter 2027 co-op as a junior game programmer.";

// Projects and education now come from the database (see server/data/portfolioContent.js).

export const services = [
  {
    id: "programming",
    title: "Programming",
    image: "/images/programming.webp",
    imageAlt: "Abstract lines of code on a dark panel.",
    summary: "C#, Java, and Python. I break a task into pieces, write the code, and debug until the behaviour matches.",
  },
  {
    id: "web",
    title: "Web development",
    image: "/images/web.webp",
    imageAlt: "A simple web layout of colored blocks.",
    summary: "HTML, CSS, JavaScript, and React, including this site. Pages that still work on a phone.",
  },
  {
    id: "gameplay",
    title: "Game development",
    image: "/images/game.webp",
    imageAlt: "A simple game controller.",
    summary: "Unity gameplay: movement, timers, scoring, puzzles, menus, and HUD with C#.",
  },
  {
    id: "assets",
    title: "3D assets",
    image: "/images/blender.webp",
    imageAlt: "Overlapping frames like a modeling viewport.",
    summary: "Blender modeling, UVs, materials, and Python prep for Unity.",
  },
];

export const skills = [
  "C#",
  "Unity",
  "Blender",
  "Python",
  "Java",
  "JavaScript",
  "SQL",
  "HTML",
  "CSS",
  "Git",
];
