import React, { useState } from 'react';
import { Calculator, BookOpen, ArrowRight, X } from 'lucide-react';

export default function ToolsAndGuides() {
  const [calcOpen, setCalcOpen] = useState(null);
  // Pump HP inputs
  const [flowLpm, setFlowLpm] = useState('250');
  const [headMeters, setHeadMeters] = useState('45');
  const [efficiency, setEfficiency] = useState('65');
  // Water Tank inputs (meters)
  const [lengthM, setLengthM] = useState('4');
  const [widthM, setWidthM] = useState('3');
  const [depthM, setDepthM] = useState('2.5');

  const flowM3s = (Number(flowLpm) || 0) / 60000;
  const eff = Math.max(0.1, (Number(efficiency) || 65) / 100);
  const powerKw = (1000 * 9.81 * flowM3s * (Number(headMeters) || 0)) / (1000 * eff);
  const estimatedHp = (powerKw * 1.341).toFixed(2);

  const tankLiters = Math.round(
    (Number(lengthM) || 0) * (Number(widthM) || 0) * (Number(depthM) || 0) * 1000
  );

  return (
    <section id="tools" className="py-12 lg:py-16 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-10">
          {/* Engineering Tools */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-5">Engineering tools</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setCalcOpen('pump')}
                className="flex items-center gap-3.5 p-4 rounded-xl bg-nexsel-green-50 border border-nexsel-green-100 hover:border-nexsel-green-400 hover:shadow-md transition-all text-left group"
              >
                <div className="w-11 h-11 rounded-lg bg-nexsel-green-700 text-white flex items-center justify-center flex-shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900 group-hover:text-nexsel-green-700">
                    Pump HP estimator
                  </p>
                  <span className="text-xs text-gray-500">Flow &amp; head sizing tool</span>
                </div>
                <ArrowRight className="w-4 h-4 text-nexsel-green-700" />
              </button>

              <button
                type="button"
                onClick={() => setCalcOpen('tank')}
                className="flex items-center gap-3.5 p-4 rounded-xl bg-nexsel-green-50 border border-nexsel-green-100 hover:border-nexsel-green-400 hover:shadow-md transition-all text-left group"
              >
                <div className="w-11 h-11 rounded-lg bg-nexsel-green-700 text-white flex items-center justify-center flex-shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900 group-hover:text-nexsel-green-700">
                    Tank capacity calculator
                  </p>
                  <span className="text-xs text-gray-500">UGT &amp; OHT volume in liters</span>
                </div>
                <ArrowRight className="w-4 h-4 text-nexsel-green-700" />
              </button>
            </div>
          </div>

          {/* Technical Guides */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-5">Technical guides</h2>
            <a
              href="#panel-gallery"
              className="flex items-center gap-3.5 p-4 rounded-xl bg-amber-50 border border-amber-200 hover:border-nexsel-orange-500 hover:shadow-md transition-all group"
            >
              <div className="w-11 h-11 rounded-lg bg-nexsel-orange-500 text-white flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-gray-900 group-hover:text-nexsel-orange-600">
                  BMS &amp; Pump Automation Guide
                </p>
                <span className="text-xs text-gray-500">
                  DLC, Multi-VFD &amp; IoT dashboard overview
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-nexsel-orange-600" />
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Engineering Calculator Modal */}
      {calcOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCalcOpen(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {calcOpen === 'pump' ? 'Pump HP Estimator' : 'Water Tank Capacity Calculator'}
              </h3>
              <button
                type="button"
                onClick={() => setCalcOpen(null)}
                aria-label="Close calculator"
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {calcOpen === 'pump' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Flow Rate (LPM)
                  </label>
                  <input
                    type="number"
                    value={flowLpm}
                    onChange={(e) => setFlowLpm(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Head (m)
                    </label>
                    <input
                      type="number"
                      value={headMeters}
                      onChange={(e) => setHeadMeters(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Efficiency (%)
                    </label>
                    <input
                      type="number"
                      value={efficiency}
                      onChange={(e) => setEfficiency(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                    />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-nexsel-green-50 border border-nexsel-green-100 text-center">
                  <p className="text-xs font-medium text-gray-600">Estimated Shaft Power</p>
                  <p className="text-3xl font-bold text-nexsel-green-700 mt-1">
                    {estimatedHp} <span className="text-base font-medium">HP</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">({powerKw.toFixed(2)} kW)</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Length (m)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={lengthM}
                      onChange={(e) => setLengthM(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Width (m)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={widthM}
                      onChange={(e) => setWidthM(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Depth (m)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={depthM}
                      onChange={(e) => setDepthM(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nexsel-green-600 outline-none"
                    />
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-nexsel-green-50 border border-nexsel-green-100 text-center">
                  <p className="text-xs font-medium text-gray-600">Total Storage Capacity</p>
                  <p className="text-3xl font-bold text-nexsel-green-700 mt-1">
                    {tankLiters.toLocaleString('en-IN')}{' '}
                    <span className="text-base font-medium">Liters</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    ({(tankLiters / 1000).toFixed(2)} m&sup3;)
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
