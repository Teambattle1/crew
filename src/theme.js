// Palette for WELCOME — spejler tailwind.config.js (eventday "varm jord"-tema).
// Komponenterne bruger inline-farver via { C }, så DB/markup kan styre layout uden
// at kæmpe med utility-klasser. Hold denne i sync med tailwind.config.js.
export const C = {
  ink: "#16201C", // mørk skovgrøn — primær tekst & logo
  inkSoft: "#23332C", // blødere mørk — gradients
  cream: "#F4EEE2", // varm baggrund
  cream2: "#FBF7EE", // lysere varm — kort/drawer
  paper: "#FFFEFA", // næsten hvid — kortflader
  ember: "#DA6433", // accent — "i gang"
  emberSoft: "#EFA877", // blød accent
  sage: "#6E9079", // grøn — "gennemført"
  sageDeep: "#3B5A49", // dyb grøn — ikoner/knapper
  gold: "#C49A46", // guld — fremhævning
  line: "#E2D9C7", // kantlinjer
  locked: "#A89F8C", // dæmpet — låste trin (ikke i tailwind, kun her)
};

export default C;
