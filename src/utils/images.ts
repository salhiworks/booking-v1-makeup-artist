// Centralized image URLs so they can be replaced easily later.
// All photos are stable Unsplash IDs cropped for editorial composition.

const IX = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=${w}`;

export const IMAGES = {
  hero: IX('photo-1487412947147-5cebf100ffc2', 1900), // makeup artist working with brush
  heroPortrait: IX('photo-1571781926291-c477ebfd024b', 1200), // soft glam beauty look
  about: IX('photo-1522335789203-aaa2c3a4d4e0', 1400), // makeup brushes flat lay
  aboutVanity: IX('photo-1596462502278-27bfdc403348', 1200), // vanity with palettes
  studio: IX('photo-1503236823255-94609f598e71', 1600), // editorial beauty atmosphere
  bookingAccent: IX('photo-1457972729786-0411a3b2b626', 1200), // makeup palette
  serviceSoftGlam: IX('photo-1522337360788-8b13dee7a37e', 1000), // brushes / palette
  serviceFullGlam: IX('photo-1583241800698-da93f7c4ade7', 1000), // glam makeup look
  serviceBridalTrial: IX('photo-1607779097040-26e80aa78e66', 1000), // bridal preparation
  serviceBridalDay: IX('photo-1525909002-1b05e0c869d8', 1000), // bridal makeup
  servicePhotoshoot: IX('photo-1512496015851-a90fb38ba796', 1000), // photoshoot beauty
  serviceConsultation: IX('photo-1556228720-195a672e8a03', 1000), // consultation desk
  serviceDefault: IX('photo-1599733589046-9a3447a51c00', 1000),
  testimonialBride: IX('photo-1519014816548-bf5fe059798b', 800),
  brushFlatlay: IX('photo-1583241800698-9c2e5a8b5b3f', 1000),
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
