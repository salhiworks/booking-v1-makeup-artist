// Centralized image URLs so they can be replaced easily later.
// All photos are stable Unsplash IDs cropped for editorial composition.

const IX = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=${w}`;

export const IMAGES = {
  hero: IX('photo-1487412947147-5cebf100ffc2', 1900), // makeup artist working with brush
  heroPortrait: IX('photo-1571781926291-c477ebfd024b', 1200), // soft glam beauty look
  about: IX('photo-1522335789203-aabd1fc54bc9', 1400), // makeup brushes flat lay
  aboutVanity: IX('photo-1596462502278-27bfdc403348', 1200), // vanity with palettes
  studio: IX('photo-1503236823255-94609f598e71', 1600), // editorial beauty atmosphere
  bookingAccent: IX('photo-1596704017254-9b121068fb31', 1200), // makeup palette
  serviceSoftGlam: IX('photo-1594465919760-441fe5908ab0', 1000), // soft glowing makeup look
  serviceFullGlam: IX('photo-1709477542149-f4e0e21d590b', 1000), // glam makeup look
  serviceBridalTrial: IX('photo-1773688189414-7637b9b138e1', 1000), // bridal preparation
  serviceBridalDay: IX('photo-1774814304885-bb5cc796a6c3', 1000), // bridal makeup
  servicePhotoshoot: IX('photo-1512496015851-a90fb38ba796', 1000), // photoshoot beauty
  serviceConsultation: IX('photo-1764333746348-1df13b3a4aae', 1000), // palettes and products on a table
  serviceDefault: IX('photo-1516975080664-ed2fc6a32937', 1000),
  testimonialBride: IX('photo-1519014816548-bf5fe059798b', 800),
  brushFlatlay: IX('photo-1583784561105-a674080f391e', 1000),
} as const;

// Map a service name (lowercased) to a relevant image. Falls back to default.
export function serviceImageFor(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('bridal') && n.includes('trial')) return IMAGES.serviceBridalTrial;
  if (n.includes('bridal')) return IMAGES.serviceBridalDay;
  if (n.includes('photo')) return IMAGES.servicePhotoshoot;
  if (n.includes('consult')) return IMAGES.serviceConsultation;
  if (n.includes('full')) return IMAGES.serviceFullGlam;
  if (n.includes('soft') || n.includes('glam') || n.includes('event')) return IMAGES.serviceSoftGlam;
  if (n.includes('camera') || n.includes('editorial')) return IMAGES.servicePhotoshoot;
  return IMAGES.serviceDefault;
}
