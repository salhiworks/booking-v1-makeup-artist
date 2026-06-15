import { useRef } from 'react';
import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import Services from '../components/public/Services';
import About from '../components/public/About';
import Booking, { type BookingSectionHandle } from '../components/public/Booking';
import Footer from '../components/public/Footer';
import type { Service } from '../types/database';

export default function PublicPage() {
  const bookingRef = useRef<BookingSectionHandle>(null);

  const scrollToBooking = (service?: Service) => {
    bookingRef.current?.scrollIntoView(service);
  };

  const scrollToServices = () => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen">
      <Navbar onBook={() => scrollToBooking()} />
      <main>
        <Hero onBook={() => scrollToBooking()} onExplore={scrollToServices} />
        <Services onBook={scrollToBooking} />
        <About />
        <Booking ref={bookingRef} />
      </main>
      <Footer />
    </div>
  );
}
