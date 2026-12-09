import { useRef } from 'react';
import { Link } from 'react-router-dom';
import AppFooter from '../components/layout/AppFooter.jsx';
import PublicNavbar from '../components/layout/PublicNavbar.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Kicker from '../components/ui/Kicker.jsx';
import heroImage from '../assets/hero_image.png';
import MoodSequencerDemo from '../features/landing/MoodSequencerDemo.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function LandingPage() {
  useDocumentTitle('Modus - Sequence Your Soul');
  const sequencerRef = useRef(null);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background font-body text-on-surface">
      <PublicNavbar />

      <main className="flex-grow">
        <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col gap-6">
            <Kicker>MOOD-BASED PLAYLISTING</Kicker>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-heading md:text-6xl lg:text-7xl">
              Sequence
              <br />
              <span className="text-primary">Your Soul</span>
            </h1>
            <p className="max-w-lg border-l-2 border-primary pl-4 text-lg text-on-surface-variant">
              Mood-based playlisting that reacts to your rhythm. Experience high-precision listening tailored to your current emotional state.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button as={Link} to="/login" size="lg" icon="play_arrow">
                Launch App
              </Button>
              <Button size="lg" variant="secondary" onClick={() => sequencerRef.current?.scrollIntoView({ behavior: 'smooth' })}>
                Learn More
              </Button>
            </div>
          </div>

          <Card className="p-2.5">
            <div className="relative overflow-hidden rounded-md border border-outline-variant">
              <img
                alt="Bauhaus-inspired render of a music sequencer with bold geometric shapes."
                className="aspect-[4/3] w-full object-cover"
                src={heroImage}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
            </div>
          </Card>
        </section>

        <MoodSequencerDemo ref={sequencerRef} />

        <section className="border-b border-outline-variant">
          <div className="mx-auto max-w-7xl px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-bold uppercase tracking-heading text-on-surface md:text-4xl">
              Engineered for <span className="text-primary">high-precision</span> listening.
            </h2>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
