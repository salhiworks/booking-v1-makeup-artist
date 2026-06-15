import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { IMAGES } from '../../utils/images';
import { useStudio } from '../../contexts/StudioContext';

interface HeroProps {
  onBook: () => void;
  onExplore: () => void;
}

export default function Hero({ onBook, onExplore }: HeroProps) {
  const { settings } = useStudio();
  const studio = settings?.business_name || 'Maison Lumière';

  return (
    <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden">
      {/* ambient backgrounds */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-50 via-blush-50/30 to-ivory-50" />
      <div className="absolute inset-0 -z-10 bg-radial-champagne opacity-80" />
      <div className="absolute inset-0 -z-10 bg-radial-mauve" />
      <div className="absolute -top-24 -left-24 -z-10 h-[440px] w-[440px] rounded-full bg-blush-100/55 blur-3xl" />
      <div className="absolute -bottom-40 -right-24 -z-10 h-[480px] w-[480px] rounded-full bg-champagne-100/55 blur-3xl" />
      <div className="absolute inset-0 -z-10 bg-grain opacity-40 mix-blend-multiply" />

      <div className="container-prose grid lg:grid-cols-[1.05fr,1fr] gap-12 lg:gap-14 items-center">
        <div className="relative">
          <span className="eyebrow mb-6">
            <Sparkles className="h-3 w-3" />
            Signature Makeup Artistry
          </span>

          <h1 className="font-serif text-[40px] sm:text-[52px] lg:text-[64px] xl:text-[72px] leading-[0.98] tracking-editorial text-graphite-900 text-balance">
            Refined beauty,
            <br />
            <span className="italic font-light text-mauve-400">crafted</span>
            <span className="text-graphite-900"> with intention.</span>
          </h1>

          <p className="mt-6 max-w-xl text-graphite-500 text-[15.5px] leading-[1.7] text-pretty">
            {studio} is a premium makeup atelier creating editorial, bridal, and event-ready looks
            tailored to each client. Every appointment is a thoughtful, unhurried session designed
            around your skin, your story, and your moment.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={onBook} className="btn-primary">
              Book your appointment
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button onClick={onExplore} className="btn-ghost">
              Explore services
            </button>
          </div>

          {/* trust strip */}
          <div className="mt-10 flex flex-wrap items-center gap-5 text-graphite-500">
            <div className="flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-champagne-300 text-champagne-300" />
                ))}
              </div>
              <span className="text-[13px]">Trusted by 400+ brides & creatives</span>
            </div>
            <div className="h-4 w-px bg-graphite-200" />
            <div className="text-[13px]">
              <span className="font-medium text-graphite-900">10+ years</span> of artistry
            </div>
          </div>
        </div>

        {/* image composition */}
        <div className="relative">
          <div className="absolute -top-3 -left-3 hidden sm:flex items-center gap-2 z-10">
            <div className="rounded-full px-3 py-1.5 bg-white/95 backdrop-blur shadow-soft border border-ivory-200 text-[10px] uppercase tracking-[0.32em] text-mauve-500">
              Editorial · Bridal · Events
            </div>
          </div>

          <div className="relative grid grid-cols-5 grid-rows-6 gap-3 h-[480px] lg:h-[560px]">
            <div className="col-span-3 row-span-6 relative overflow-hidden rounded-[26px] shadow-ring ring-1 ring-graphite-900/5">
              <img
                src={IMAGES.hero}
                alt="Makeup artist softly applying foundation to a client in a refined studio"
                className="absolute inset-0 h-full w-full object-cover scale-105 transition-transform duration-[1400ms] ease-out hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-graphite-900/55 via-graphite-900/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-ivory-50">
                <p className="font-serif text-[22px] leading-tight tracking-editorial">Studio sessions</p>
                <p className="text-[10px] uppercase tracking-[0.32em] opacity-80 mt-1">By appointment</p>
              </div>
            </div>
            <div className="col-span-2 row-span-3 relative overflow-hidden rounded-[26px] shadow-soft ring-1 ring-graphite-900/5">
              <img
                src={IMAGES.brushFlatlay}
                alt="Premium makeup brushes and palette flat lay"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-graphite-900/30 via-transparent" />
            </div>
            <div className="col-span-2 row-span-3 relative overflow-hidden rounded-[26px] shadow-soft bg-gradient-to-br from-blush-100 via-ivory-50 to-champagne-50 p-5 flex flex-col justify-between border border-ivory-200/80">
              <div className="text-[10px] uppercase tracking-[0.32em] text-mauve-400">Atelier</div>
              <div>
                <p className="font-serif text-[26px] text-graphite-900 leading-tight">Soft glam.</p>
                <p className="font-serif text-[26px] italic text-mauve-400 leading-tight">Real skin.</p>
                <p className="mt-3 text-[11.5px] text-graphite-500 leading-relaxed">Camera-ready finishes that still feel like you.</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -right-2 hidden md:flex items-center gap-3 bg-white/95 backdrop-blur rounded-2xl px-3.5 py-2.5 border border-ivory-200 shadow-card">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-mauve-50 text-mauve-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="text-[13px] leading-tight">
              <div className="font-medium text-graphite-900">Personalized prep</div>
              <div className="text-graphite-400 text-[11.5px] mt-0.5">Consultation included</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
