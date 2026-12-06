import { MotionConfig } from 'framer-motion';
import { Nav } from './components/Nav';
import { Hero } from './components/hero/Hero';
import { InkFilters } from './components/hero/Stamp';
import { Cursor } from './components/ui/Cursor';
import { About } from './components/sections/About';
import { Work } from './components/sections/Work';
import { Experience } from './components/sections/Experience';
import { Stack } from './components/sections/Stack';
import { Contact } from './components/sections/Contact';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <InkFilters />
      <Nav />
      <main id="main">
        <Hero />
        <About n={1} />
        <Work n={2} />
        <Experience n={3} />
        <Stack n={4} />
        <Contact n={5} />
      </main>
      <Cursor />
    </MotionConfig>
  );
}
