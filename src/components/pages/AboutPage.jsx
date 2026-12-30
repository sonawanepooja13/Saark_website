import React from 'react';
import PageHead from './PageHead';
import AboutSection from '../AboutSection';
import Process from '../home/Process';

export default function AboutPage() {
  return (
    <main className="page">
      <PageHead title="About SAARK" doc="About" text="Industrial automatic pump controllers and water management systems, engineered in Pune since 2018." />
      <AboutSection />
      <Process />
    </main>
  );
}
