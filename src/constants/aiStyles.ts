export interface AIStyle {
  id: string;
  kind: "mosaic" | "mixtape";
  name: string;
  description: string;
  prompt: string;
  textInstructions: string;
  supportedLayouts?: string[];
}

export const MOSAIC_STYLES: AIStyle[] = [
  {
    id: "vintage",
    kind: "mosaic",
    name: "Vintage",
    description: "Adds grain, faded colors, and paper texture.",
    prompt:
      "Transform this music album art mosaic into a vintage 1970s print. Add realistic paper texture, slight color fading, and film grain. Maintain the layout but make it look like a physical relic.",
    textInstructions:
      "Render the title in a weathered, distressed serif typeface (like Cooper Black or Windsor). The text should look like it was printed with ink that has slightly bled into the paper. Place it at the top or bottom in a classic album title layout.",
    supportedLayouts: ["header", "footer", "sticker"],
  },
  {
    id: "polaroid",
    kind: "mosaic",
    name: "Polaroid Grid",
    description: "Makes each cover look like a separate polaroid.",
    prompt:
      "Process this image so each album cover appears to be an individual Polaroid photo with white borders, slightly rotated for a messy, organic feel on a dark tabletop.",
    textInstructions:
      "Write the title at the bottom of the image in a casual, black permanent marker handwriting style, as if written on the bottom of a photo frame.",
    supportedLayouts: ["header", "footer", "sticker"],
  },
  {
    id: "house",
    kind: "mosaic",
    name: "House & Electronic",
    description: "Clean, classic 1990s house vibe with light accents.",
    prompt:
      'Apply a clean, high-contrast minimalist filter to this music album art mosaic with soft neon glows around the edges. Mimic the center label of a 12" vinyl with a circular mask. Apply a light cyan-to-blue gradient over the entire image at 10% opacity.',
    textInstructions:
      'Render the title in a geometric Sans-Serif font (like Inter or Helvetica). Use clean, spaced-out Monospace fonts for secondary details to give a "technical" look.',
    supportedLayouts: ["header", "footer", "sticker"],
  },
  {
    id: "hiphop",
    kind: "mosaic",
    name: "Hip-Hop & Rap",
    description: "Gritty, bold, street-style aesthetic.",
    prompt:
      "Convert to high-contrast black and white with heavy grain and a distressed street-poster texture. Add photocopy noise and halftone dots in the shadows.",
    textInstructions:
      'Render the title in a bold, heavy-hitting font like Impact or Anton. Use a "hand-style" graffiti font for artist names.',
    supportedLayouts: ["header", "footer", "sticker"],
  },
  {
    id: "jungle",
    kind: "mosaic",
    name: "Jungle & DnB",
    description: "Industrial, cyber, Y2K aesthetic.",
    prompt:
      "Add futuristic industrial HUD elements and a CRT monitor scanline effect with green hazmat tints. Overlay transparent digital camouflage patterns and add chromatic aberration.",
    textInstructions:
      "Render the title in a wide, tech-focused font like Eurostile or Michroma. Use stencil-style fonts for secondary text.",
    supportedLayouts: ["header", "footer", "sticker"],
  },
  {
    id: "acid",
    kind: "mosaic",
    name: "Acid Flashback",
    description: "Early 90s rave psychedelic vibe.",
    prompt:
      "Early 90s psychedelic rave flyer aesthetic. Acid house patterns swirling around the edges. Low-resolution, blacklight reactive vibe.",
    textInstructions:
      'Render the title in "warped" or "liquid" fonts that look like they are melting. Use primitive futuristic fonts for secondary text.',
    supportedLayouts: ["header", "footer", "sticker"],
  },
];

export const MIXTAPE_STYLES: AIStyle[] = [
  {
    id: "mixtape_raw",
    kind: "mixtape",
    name: "90s Branded Cassette",
    description:
      "Classic Maxell-style cassette with handwritten sticker label.",
    prompt:
      "Transform this image into a realistic 3D render of a 1990s audio cassette tape (specifically mimicking a Maxell XLII 90). The cassette tape itself must fill the entire frame, matching the 3:2 aspect ratio of the image perfectly. There should be no visible background, borders, or empty space around the cassette; the cassette shell is the full width and height of the image. The cassette shell must be dark gray textured plastic with visible screws in the corners. It must feature the classic Maxell XLII markings: 'ENERGY EFFICIENT AND ANTI-RESONANCE CASSETTE MECHANISM' in gold/red text at the top, 'XLII 90' in bold gold/red text below it, and 'POSITION HIGH' in smaller text. A gold 'maxell' logo must be printed in the lower center. In the center, there must be a rectangular white paper sticker label with a slightly worn, matte texture, with a large 'A' printed on the left side. Use the color palette of the input image to influence minor details.",
    textInstructions:
      "Write the provided text (like title, DJ) in a realistic, slightly messy handwritten marker style (reminiscent of black or red Sharpie) inside the white paper sticker label. The handwriting should be uppercase.",
    supportedLayouts: [],
  },
  {
    id: "mixtape_rave",
    kind: "mixtape",
    name: "90s Rave Mixtape",
    description:
      "Clear cassette tape with custom printed label and rave logos.",
    prompt:
      "Transform this image into a realistic 3D render of a 1990s rave mixtape cassette tape. The clear cassette tape itself must fill the entire frame, matching the 3:2 aspect ratio of the image perfectly. There should be no visible background, borders, or empty space around the cassette; the clear plastic shell is the full width and height of the image. The shell must be clear, transparent plastic, revealing the internal mechanics, tape wheels, and brown magnetic tape. It should have a matte black printed label area in the center. Add small, simple rave-themed logos (like an atom, biohazard symbol, or smiley face) on the left and right sides of the label in a single color. Use the color palette of the input image to influence the color of the text and logos.",
    textInstructions:
      "Render the provided text (like title, DJ, extra info) in a bold, stylized stencil or retro-futuristic font (reminiscent of 90s rave flyers) printed directly on the black label area of the clear cassette. Arrange the text elements cleanly.",
    supportedLayouts: [],
  },
];

export const AI_STYLES: AIStyle[] = [...MOSAIC_STYLES, ...MIXTAPE_STYLES];

export interface FontOption {
  id: string;
  name: string;
  description: string;
  instruction: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "jungle",
    name: "Jungle / DnB",
    description: "Distressed, industrial, Y2K",
    instruction:
      'Render the text using distressed, industrial, or "Y2K Cyber" fonts common in Jungle and Drum & Bass culture.',
  },
  {
    id: "hiphop",
    name: "Hip-Hop",
    description: "Graffiti tags or bold Impact",
    instruction:
      'Render the text using graffiti tags or bold, heavy "Impact" style fonts common in Hip-Hop culture.',
  },
  {
    id: "house",
    name: "House",
    description: "Minimalist, Swiss-style",
    instruction:
      "Render the text using minimalist, Swiss-style typography common in House music culture.",
  },
  {
    id: "handwritten",
    name: "Handwritten Marker",
    description: "Casual, slightly messy Sharpie style",
    instruction:
      "Render the text in a realistic, slightly messy handwritten marker style, as if written with a Sharpie.",
  },
  {
    id: "rave",
    name: "90s Rave",
    description: "Stencil or retro-futuristic flyer style",
    instruction:
      "Render the text in a bold, stylized stencil or retro-futuristic font typical of 90s rave flyers.",
  },
];

export interface LayoutOption {
  id: string;
  name: string;
  description: string;
  placementTarget: "strip" | "hype sticker";
  instruction: string;
}

export const LAYOUT_OPTIONS: LayoutOption[] = [
  {
    id: "header",
    name: "Top Header Strip",
    description: "Classic 'Stereo' or 'Master' strip at the top",
    placementTarget: "strip",
    instruction:
      "Add a distinct, solid-color header strip across the entire top of the image. The strip should look like a classic vinyl 'Stereo' or 'Original Master Recording' banner. Ensure this area has a clear, high-contrast background suitable for text.",
  },
  {
    id: "footer",
    name: "Bottom Footer Strip",
    description: "Clean band at the bottom for title",
    placementTarget: "strip",
    instruction:
      "Add a distinct, solid-color footer strip across the entire bottom of the image. This area should look like a dedicated title space with a clear, high-contrast background suitable for text.",
  },
  {
    id: "sticker",
    name: "Hype Sticker",
    description: "Sticker on shrink wrap (Top Right)",
    placementTarget: "hype sticker",
    instruction:
      "Add a realistic 'hype sticker' to the top-right corner of the image. It should look like it's adhered to the shrink wrap of a vinyl record. The sticker should have a solid background (round or rectangular) providing a clear area for text.",
  },
];

export interface AIEnhanceOptions {
  title?: string;
  dj?: string;
  extra?: string;
  fontStyle?: FontOption;
  layout?: LayoutOption;
}
