import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { BLOGS } from '../data/siteData';

export default function BlogsSection() {
  return (
    <section id="blogs" className="py-16 lg:py-24 relative overflow-hidden bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
            Engineering Insights &amp; Case Studies
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {BLOGS.map((post) => (
            <a
              key={post.title}
              href={post.href}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="h-52 overflow-hidden bg-gray-100">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-nexsel-green-700 mb-3">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{post.date}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-nexsel-green-700 transition-colors flex-1">
                  {post.title}
                </h3>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-nexsel-orange-600">
                  Read Article
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="#panel-gallery"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-nexsel-green-700 hover:bg-nexsel-green-800 text-white font-semibold text-sm transition-colors shadow-sm"
          >
            View More
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
