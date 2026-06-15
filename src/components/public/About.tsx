import { Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { IMAGES } from '../../utils/images';

const pillars = [
  {
    icon: Sparkles,
    title: 'Couture approach',
    body: 'Every look is composed from scratch — never a template — using premium products and considered techniques.',
  },
  {
    icon: Leaf,
    title: 'Skin-first prep',
    body: 'A complexion-led routine that lets your real skin breathe through every layer.',
  },
  {
    icon: ShieldCheck,
    title: 'Spotless kit',
    body: 'Hygiene-trained, sanitized brushes and disposables for every session, every client.',
  },
  {
    icon: Heart,
    title: 'Unhurried service',
    body: 'Generous timing per appointment so the moment is calm, present, and yours.',
  },
];

export default function About() {
  return (
    <section id="about" className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-100 to-ivory-50" />
      <div className="absolute inset-0 -z-10 bg-radial-mauve opacity-50" />
      <div className="container-prose grid lg:grid-cols-[1fr,1.05fr] gap-12 lg:gap-16 items-center">
        {/* image collage */}
        <div className="relative">
          <div className="grid grid-cols-6 grid-rows-6 gap-3 h-[500px] lg:h-[580px]">
            <div className="col-span-4 row-span-5 relative overflow-hidden rounded-[26px] shadow-ring ring-1 ring-graphite-900/5">
              <img
                src={IMAGES.studio}
                alt="Elegant makeup studio with soft natural light and refined details"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-graphite-900/40 via-transparent to-transparent" />
            </div>
            <div className="col-span-2 row-span-3 relative overflow-hidden rounded-[26px] shadow-soft ring-1 ring-graphite-900/5">
              <img
                src={IMAGES.aboutVanity}
                alt="A makeup artist's vanity with curated palettes"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] hover:scale-105"
              />
            </div>
            <div className="col-span-2 row-span-2 relative overflow-hidden rounded-[26px] shadow-soft bg-gradient-to-br from-ivory-50 to-blush-50 border border-ivory-200 p-4 flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-[0.32em] text-mauve-400">Since 2014</span>
              <div>
                <p className="font-serif text-[28px] text-graphite-900 leading-tight tracking-editorial">A decade</p>
                <p className="font-serif text-[22px] italic text-mauve-400 leading-tight">of artistry</p>
              </div>
            </div>
            <div className="col-span-4 row-span-1 relative overflow-hidden rounded-[26px] shadow-soft ring-1 ring-graphite-900/5">
              <img
                src={IMAGES.about}
                alt="Premium brushes arranged on a marble surface"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] hover:scale-105"
              />
            </div>
          </div>
        </div>

        {/* text */}
        <div>
          <span className="eyebrow">The Atelier</span>
          <h2 className="mt-3 font-serif text-[34px] lg:text-[44px] text-graphite-900 leading-[1.05] tracking-editorial text-balance">
            A quiet studio for
            <span className="italic font-light text-mauve-400"> camera-ready</span> beauty.
          </h2>
          <p className="mt-5 text-graphite-500 text-[14.5px] leading-relaxed">
            Born from years inside editorial and bridal sets, our atelier is a calm, refined space for
            makeup that feels like you — only more present. From the first sketch to final touch, we
            obsess over fit, finish, and the way light meets skin.
          </p>
          <p className="mt-3 text-graphite-500 text-[14.5px] leading-relaxed">
            Whether you're preparing for a wedding morning, a campaign shoot, or an unforgettable
            evening, every session is private, considered, and built around you.
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-3">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="group rounded-2xl border border-ivory-200 bg-white/80 backdrop-blur p-4 transition-all duration-300 hover:bg-white hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-mauve-50 text-mauve-400 transition-colors group-hover:bg-mauve-100">
                    <p.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-serif text-[16.5px] text-graphite-900 leading-tight tracking-editorial">{p.title}</h3>
                    <p className="mt-1 text-[12.5px] text-graphite-500 leading-relaxed">{p.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
