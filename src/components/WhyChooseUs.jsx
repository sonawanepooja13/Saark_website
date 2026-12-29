import React from 'react';
import { Wrench, HeartHandshake, Lightbulb, Cpu, ArrowRight } from 'lucide-react';
import { WHY_CHOOSE_US } from '../data/siteData';

const ICONS = {
  wrench: Wrench,
  heart: HeartHandshake,
  lightbulb: Lightbulb,
  cpu: Cpu,
};

export default function WhyChooseUs() {
  return (
    <section id="why-choose-us" className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-sm font-semibold text-nexsel-green-700 uppercase tracking-wider mb-2">
            Saark Exploration Pvt Ltd
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Why Choose Saark</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = ICONS[item.icon] || Cpu;
            return (
              <div
                key={item.title}
                className="p-7 rounded-2xl bg-gray-50 border border-gray-100 hover:border-nexsel-green-300 hover:bg-nexsel-green-50/40 hover:shadow-lg transition-all duration-300 text-center group flex flex-col items-center"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-nexsel-green-700 text-white flex items-center justify-center shadow-md group-hover:bg-nexsel-orange-500 group-hover:scale-105 transition-all">
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-gray-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-gray-600 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            Read More
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
