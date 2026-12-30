import React from 'react';
import PageHead from './PageHead';
import Projects from '../home/Projects';
import PanelGallery from '../PanelGallery';

export default function ProjectsPage() {
  return (
    <main className="page">
      <PageHead title="Projects and installations" doc="Projects" text="SAARK panels commissioned on residential, commercial, healthcare, treatment and fire safety sites, with photographs of finished panels and their wiring." />
      <Projects all />
      <PanelGallery />
    </main>
  );
}
