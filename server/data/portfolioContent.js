/*
 * My portfolio projects and education. "npm run seed" saves these in the
 * database (projects and qualifications collections). After that the pages
 * read everything from the database, and the admin edits them on the site.
 *
 * "match" lists titles an existing record may already have, so the seed
 * updates that record instead of adding a duplicate.
 */
const owner = {
  firstname: "Jude",
  lastname: "Anandaraj",
  email: "gerryn.017@gmail.com",
};

export const projects = [
  {
    ...owner,
    order: 1,
    title: "No Way Out",
    kind: "Escape-room game",
    image: "/images/no-way-out.webp",
    imageAlt: "Cover art for No Way Out, an escape-room game.",
    href: "https://jude-anandaraj.github.io/#games",
    tools: ["Unity", "C#", "Blender"],
    role: "Solo programmer and world builder for a first-person, five-level escape room.",
    outcome:
      "A timed run with walking, crouch, jump, puzzles, pickups, health, scoring, menus, and custom Blender assets in Unity.",
    description: "First-person, five-level escape room built in Unity.",
  },
  {
    ...owner,
    order: 2,
    title: "3D game assets",
    kind: "Weapons and props",
    image: "/images/game-assets.webp",
    imageAlt: "An axe and two swords on a workbench.",
    href: "https://jude-anandaraj.github.io/assets.html",
    tools: ["Blender", "Python", "Unity"],
    role: "Modeled game-ready weapons and props, including an axe and two swords, and scripted prep in Blender Python.",
    outcome: "Meshes are UV-mapped, shaded, and organized so they import cleanly into Unity levels.",
    description: "Game-ready weapons and props modeled in Blender.",
  },
  {
    ...owner,
    order: 3,
    title: "Dark Protocol",
    kind: "Horror level",
    image: "/images/dark-protocol.webp",
    imageAlt: "A narrow concrete hallway lit by one amber lamp.",
    href: "https://jude-anandaraj.github.io/#games",
    tools: ["Unity", "C#"],
    role: "Blocked a claustrophobic horror layout around narrow corridors, echo chambers, and sightlines.",
    outcome: "Player guidance comes from geometry and lighting instead of a long tutorial.",
    description: "Claustrophobic horror level blocked out in Unity.",
  },
  {
    ...owner,
    order: 4,
    title: "Full Stack Portfolio (MERN)",
    kind: "Web application",
    image: "/images/web.webp",
    imageAlt: "A simple web layout of colored blocks.",
    tools: ["React", "Node.js", "Express", "MongoDB"],
    role: "Built this portfolio as a full stack app: React frontend, Express API, MongoDB database, and JWT sign in.",
    outcome: "Visitors can sign up and sign in; the admin manages projects, education, and messages from the site.",
    description:
      "React frontend connected to an Express + MongoDB backend with JWT sign in and admin roles.",
    completion: new Date("2026-12-05"),
  },
];

export const qualifications = [
  {
    ...owner,
    order: 1,
    match: ["Advanced Diploma - Game Programming"],
    title: "Ontario College Advanced Diploma",
    program: "Game Programming (Co-op)",
    school: "Centennial College",
    place: "Toronto, ON",
    start: "January 2026",
    end: "December 2028",
    status: "In progress",
    description:
      "Institutional GPA 4.31 / 4.37. Course work in Unity, C#, 3D assets, programming, SQL, and testing.",
    courses: [
      "C# Programming",
      "2D Games with Unity and C#",
      "Assets for Game Developers",
      "Programming I",
      "Database Concepts (SQL)",
      "Testing and QA",
    ],
    completion: new Date("2028-12-18"),
  },
  {
    ...owner,
    order: 2,
    title: "Professional preparation",
    program: "Employment Preparation (COOP 321)",
    school: "Centennial College",
    place: "Toronto, ON",
    start: "Fall 2026",
    end: "Winter 2027",
    status: "In progress",
    description: "Preparation for a Winter 2027 co-op term.",
    courses: [],
  },
];
