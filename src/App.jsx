import React, { useState, useEffect, useRef } from 'react';

// --- Constants & Config ---
const FEATURE_GROUPS = [
  {
    id: 'size',
    name: 'Size & Space',
    features: [
      { id: 'sqft_living', name: 'Living Area', min: 400, max: 10000, step: 100, unit: 'sqft', default: 2500 },
      { id: 'sqft_lot', name: 'Lot Size', min: 1000, max: 50000, step: 500, unit: 'sqft', default: 5000 },
      { id: 'sqft_above', name: 'Above Ground', min: 400, max: 8000, step: 100, unit: 'sqft', default: 2000 },
    ]
  },
  {
    id: 'rooms',
    name: 'Rooms',
    features: [
      { id: 'bedrooms', name: 'Bedrooms', min: 1, max: 10, step: 1, unit: '', default: 3 },
      { id: 'bathrooms', name: 'Bathrooms', min: 1, max: 8, step: 0.5, unit: '', default: 2.5 },
      { id: 'floors', name: 'Floors', min: 1, max: 4, step: 0.5, unit: '', default: 2 },
    ]
  },
  {
    id: 'quality',
    name: 'Quality & Condition',
    features: [
      { id: 'grade', name: 'Grade (1-13)', min: 1, max: 13, step: 1, unit: '', default: 7 },
      { id: 'condition', name: 'Condition (1-5)', min: 1, max: 5, step: 1, unit: '', default: 3 },
      { id: 'view', name: 'View Score', min: 0, max: 4, step: 1, unit: '', default: 0 },
    ]
  },
  {
    id: 'location',
    name: 'Location & Age',
    features: [
      { id: 'yr_built', name: 'Year Built', min: 1900, max: 2024, step: 1, unit: '', default: 1990 },
      { id: 'lat', name: 'Latitude', min: 47.1, max: 47.8, step: 0.01, unit: '°', default: 47.51 },
      { id: 'long', name: 'Longitude', min: -122.5, max: -121.3, step: 0.01, unit: '°', default: -122.25 },
    ]
  }
];

const MODELS = [
  { name: 'Linear Regression', r2: 0.701, color: 'cyan' },
  { name: 'Decision Tree', r2: 0.754, color: 'violet' },
  { name: 'Random Forest', r2: 0.887, color: 'gold', best: true },
];

const FEATURE_IMPORTANCE = [
  { name: 'Living Area', value: 0.42 },
  { name: 'Grade', value: 0.28 },
  { name: 'Latitude', value: 0.12 },
  { name: 'Year Built', value: 0.06 },
  { name: 'Bathrooms', value: 0.04 },
  { name: 'View Score', value: 0.03 },
  { name: 'Longitude', value: 0.03 },
  { name: 'Bedrooms', value: 0.02 },
];

// --- Components ---

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.ref ? canvasRef.ref : canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 1,
      speed: Math.random() * 0.5 + 0.1,
      opacity: Math.random() * 0.5 + 0.1,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < -10) p.y = canvas.height + 10;
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-40" />;
};

const NumberCounter = ({ value, duration = 1000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    if (start === end) return;

    let totalMiliseconds = duration;
    let incrementTime = (totalMiliseconds / end) * 5;

    // Safety for large numbers
    if (incrementTime < 10) incrementTime = 16;

    let timer = setInterval(() => {
      start += Math.ceil(end / (duration / incrementTime));
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
};

const App = () => {
  const [activeTab, setActiveTab] = useState('predict');
  const [inputs, setInputs] = useState(() => {
    const initial = {};
    FEATURE_GROUPS.forEach(g => g.features.forEach(f => initial[f.id] = f.default));
    return initial;
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (id, val) => {
    setInputs(prev => ({ ...prev, [id]: parseFloat(val) }));
  };

  const runPrediction = async () => {
    setLoading(true);
    setPrediction(null);

    // Simulate AI API call
    await new Promise(resolve => setTimeout(resolve, 1800));

    // Mock logic based on sqft and grade
    const basePrice = inputs.sqft_living * 250;
    const gradeMultiplier = 1 + (inputs.grade - 7) * 0.15;
    const locationBonus = (inputs.lat - 47) * 500000;
    const finalPrice = Math.round((basePrice * gradeMultiplier + locationBonus) * 83 / 1000) * 1000;

    setPrediction({
      price: finalPrice,
      low: finalPrice * 0.92,
      high: finalPrice * 1.08,
      median: 45000000,
      drivers: [
        { name: 'Living Area', impact: '+25%', type: 'positive' },
        { name: 'Grade Score', impact: '+12%', type: 'positive' },
        { name: 'Property Age', impact: '-4%', type: 'negative' }
      ]
    });
    setLoading(false);
  };

  return (
    <div className="relative min-h-screen selection:bg-cyan-500/30">
      <ParticleBackground />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 w-full glass-card border-x-0 border-t-0 p-4 mb-8">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-cyan-400 shadow-[0_0_10px_rgba(0,245,255,0.5)] flex items-center justify-center">
              <div className="w-2 h-2 bg-violet-500 rounded-full animate-pulse" />
            </div>
            <h1 className="text-xl font-bold uppercase tracking-widest text-emerald-50">House HUD</h1>
          </div>

          <div className="flex gap-2 p-1 rounded-lg bg-black/40 border border-white/5">
            {['predict', 'models', 'insights'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded capitalize mono-font transition-all ${activeTab === tab
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(0,245,255,0.2)]'
                  : 'text-slate-400 hover:text-white'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 pb-20 relative z-10">
        {activeTab === 'predict' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Left: Sliders */}
            <div className="lg:col-span-7 space-y-6">
              {FEATURE_GROUPS.map(group => (
                <section key={group.id} className="glass-card p-6 rounded-xl">
                  <h3 className="text-sm font-bold text-violet-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <span className="w-4 h-[1px] bg-violet-400/30"></span>
                    {group.name}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                    {group.features.map(f => (
                      <div key={f.id} className="space-y-3">
                        <div className="flex justify-between items-center">
                          <label className="text-xs uppercase mono-font text-slate-400">{f.name}</label>
                          <span className="text-sm font-bold text-cyan-400 mono-font">
                            {inputs[f.id]} <span className="text-[10px] text-slate-500 uppercase">{f.unit}</span>
                          </span>
                        </div>
                        <input
                          type="range"
                          min={f.min}
                          max={f.max}
                          step={f.step}
                          value={inputs[f.id]}
                          onChange={(e) => handleInputChange(f.id, e.target.value)}
                          className="w-full"
                          style={{
                            background: `linear-gradient(90deg, #00f5ff ${(inputs[f.id] - f.min) / (f.max - f.min) * 100}%, rgba(255,255,255,0.08) 0%)`
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Right: Results */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 space-y-8">

                {/* Predict Button */}
                <button
                  onClick={runPrediction}
                  disabled={loading}
                  className="w-full btn-primary group disabled:opacity-50"
                >
                  {loading ? (
                    <span className="relative z-10">Analyzing Void...</span>
                  ) : (
                    <span className="relative z-10">Estimate Price</span>
                  )}
                  {loading && <div className="absolute inset-0 bg-cyan-400/20 animate-pulse overflow-hidden">
                    <div className="absolute w-full h-[2px] bg-cyan-400 shadow-[0_0_15px_#00f5ff] animate-[scan-line_1s_ease-in-out_infinite]" />
                  </div>}
                </button>

                {/* Price Display Card */}
                <div className={`glass-card p-8 rounded-2xl text-center relative overflow-hidden transition-all duration-700 ${prediction ? 'opacity-100 scale-100' : 'opacity-30 scale-95 pointer-events-none'}`}>
                  {prediction && (
                    <div className="relative z-10 float-anim">
                      <div className="text-xs uppercase tracking-[0.3em] text-slate-400 mb-2 mono-font">Estimated Value</div>
                      <div className="inline-block relative mb-4">
                        <div className="pulse-ring w-24 h-24 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                        <h2 className="text-6xl font-black text-cyan-400 shadow-cyan-500/20 drop-shadow-[0_0_15px_rgba(0,245,255,0.6)]">
                          ₹<NumberCounter value={prediction.price} />
                        </h2>
                      </div>

                      <div className="flex justify-center items-center gap-4 mt-4">
                        <div className={`px-3 py-1 rounded border text-xs font-bold mono-font ${prediction.price > prediction.median ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' : 'border-rose-500/50 text-rose-400 bg-rose-500/10'}`}>
                          {prediction.price > prediction.median ? '↑ ' : '↓ '}
                          {Math.abs(Math.round((prediction.price - prediction.median) / prediction.median * 100))}% vs Median
                        </div>
                      </div>

                      <div className="mt-8 space-y-2">
                        <div className="flex justify-between text-[10px] uppercase mono-font text-slate-500">
                          <span>Confidence Range</span>
                          <span>{((prediction.high - prediction.low) / prediction.price * 100).toFixed(1)}% variance</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full relative overflow-hidden">
                          <div
                            className="absolute h-full bg-gradient-to-r from-cyan-500 to-violet-500 shadow-[0_0_8px_#00f5ff]"
                            style={{
                              left: '20%',
                              width: '60%'
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] mono-font text-slate-400 px-1">
                          <span>₹{prediction.low.toLocaleString('en-IN')}</span>
                          <span>₹{prediction.high.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  {!prediction && !loading && (
                    <div className="py-20 text-slate-500 mono-font text-sm">
                      Input parameters and initiate scan
                    </div>
                  )}
                </div>

                {/* Drivers Card */}
                {prediction && (
                  <div className="glass-card p-6 rounded-xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mono-font mb-4">Key Value Drivers</h3>
                    {prediction.drivers.map((driver, i) => (
                      <div key={i} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${driver.type === 'positive' ? 'text-cyan-400 bg-cyan-400/10' : 'text-rose-400 bg-rose-400/10'}`}>
                            0{i + 1}
                          </div>
                          <span className="text-sm text-slate-200">{driver.name}</span>
                        </div>
                        <span className={`text-sm font-bold mono-font ${driver.type === 'positive' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {driver.impact}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'models' && (
          <div className="max-w-4xl mx-auto space-y-8 py-8">
            <h2 className="text-center text-3xl font-black mb-12 text-slate-100 uppercase tracking-[0.2em]">Prediction Engine Core</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {MODELS.map(model => (
                <div key={model.name} className={`glass-card p-8 rounded-2xl relative overflow-hidden group ${model.best ? 'border-violet-500/50 bg-violet-500/5' : ''}`}>
                  {model.best && (
                    <div className="absolute top-0 right-0 bg-violet-500 text-[10px] font-bold px-3 py-1 uppercase tracking-tighter shadow-lg">Optimal</div>
                  )}
                  <h4 className="text-xs uppercase mono-font text-slate-400 mb-8">{model.name}</h4>
                  <div className="text-5xl font-black text-cyan-400 drop-shadow-[0_0_10px_rgba(0,245,255,0.4)] mb-4 mono-font">{model.r2}</div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-6">R² Test Accuracy</div>

                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-1000 ${model.best ? 'bg-violet-500 shadow-[0_0_10px_#b44bff]' : 'bg-cyan-500'}`}
                      style={{ width: `${model.r2 * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="glass-card p-6 rounded-xl border-dashed border-white/10 text-center py-12">
              <p className="text-slate-400 text-sm italic mono-font">"Models are cross-validated on the King County housing dataset."</p>
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="max-w-4xl mx-auto space-y-12 py-8">
            <div className="glass-card p-8 rounded-2xl">
              <h3 className="text-lg font-bold text-slate-100 uppercase tracking-widest mb-10 text-center">Feature Importance Matrix</h3>
              <div className="space-y-6">
                {FEATURE_IMPORTANCE.map((feat, i) => (
                  <div key={feat.name} className="space-y-2 group animate-in fade-in slide-in-from-left duration-700" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="flex justify-between text-xs mono-font">
                      <span className="text-slate-300 group-hover:text-cyan-400 transition-colors uppercase">{feat.name}</span>
                      <span className="text-slate-500">{(feat.value * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-1000 ease-out"
                        style={{ width: `${feat.value * 100}%`, filter: `brightness(${1 + feat.value * 0.5})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 rounded-xl border-l-4 border-l-cyan-500">
                <h4 className="text-xs uppercase mono-font text-cyan-400 mb-3">Market Alpha</h4>
                <p className="text-sm text-slate-300 leading-relaxed">Homes with "Grade 9" or higher command a 22% premium over baseline, regardless of square footage.</p>
              </div>
              <div className="glass-card p-6 rounded-xl border-l-4 border-l-violet-500">
                <h4 className="text-xs uppercase mono-font text-violet-400 mb-3">Location Symmetry</h4>
                <p className="text-sm text-slate-300 leading-relaxed">Price volatility increases by 15% for properties within 2km of the central latitude corridor.</p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-12 text-center text-[10px] uppercase text-slate-600 mono-font tracking-[0.4em] relative z-10">
        &copy; 2077 House Systems // Secure Connection Established
      </footer>
    </div>
  );
};

export default App;
