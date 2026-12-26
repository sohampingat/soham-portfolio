import Space from '@/components/space';
import Navbar from '@/components/navbar';
import Hero from '@/components/hero';
import About from '@/components/about';
import Experience from '@/components/experience';
import Skills from '@/components/skills';
import Projects from '@/components/projects';
import Patent from '@/components/patent';
import Certifications from '@/components/certifications';
import Leadership from '@/components/leadership';
import Contact from '@/components/contact';
import Footer from '@/components/footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <Space />
      <main>
        <Hero />
        <About />
        <Projects />
        <Experience />
        <Skills />
        <Patent />
        <Certifications />
        <Leadership />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
