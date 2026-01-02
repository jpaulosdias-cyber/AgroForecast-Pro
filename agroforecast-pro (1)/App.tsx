
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { WeatherData } from './types';
import { fetchAgroWeatherData } from './services/geminiService';
import { generateForecastPDF } from './services/pdfService';
import { 
  SunIcon, SunriseIcon, DropletIcon, 
  ChevronLeftIcon, ChevronRightIcon, CalendarIcon 
} from './components/Icons';
import ForecastCard, { parseSafeDate } from './components/ForecastCard';

const App: React.FC = () => {
  const [cityInput, setCityInput] = useState('Pontal, SP');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadWeather = useCallback(async (location: string) => {
    const query = location.trim();
    if (!query) return;
    
    setLoading(true);
    try {
      const data = await fetchAgroWeatherData(query);
      if (data && data.forecast && data.forecast.length > 0) {
        setWeatherData(data);
        setActiveDayIndex(0);
        // Atualiza o input com o local oficial
        setCityInput(`${data.city}${data.state ? `, ${data.state}` : ''}`);
      }
    } catch (e) {
      console.error("Falha ao buscar clima:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather('Pontal, SP');
  }, [loadWeather]);

  const handleDownloadPDF = () => {
    if (weatherData) generateForecastPDF(weatherData);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value; // YYYY-MM-DD
    if (!val || !weatherData) return;

    const index = weatherData.forecast.findIndex(d => {
      const dISO = parseSafeDate(d.date).toISOString().split('T')[0];
      return dISO === val;
    });

    if (index !== -1) {
      setActiveDayIndex(index);
    }
  };

  const activeDay = weatherData?.forecast?.[activeDayIndex];
  const datePickerValue = activeDay ? parseSafeDate(activeDay.date).toISOString().split('T')[0] : '';

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-24 selection:bg-emerald-100 selection:text-emerald-900">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={() => loadWeather('Pontal, SP')}>
            <div className="w-11 h-11 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100">
              <SunIcon className="w-7 h-7 text-white" />
            </div>
            <span className="font-black text-slate-800 tracking-tighter text-2xl hidden md:block uppercase">
              Agro<span className="text-emerald-600">Pro</span>
            </span>
          </div>

          <form 
            className="flex-1 max-w-xl flex gap-2" 
            onSubmit={(e) => { e.preventDefault(); loadWeather(cityInput); }}
          >
            <div className="relative flex-1">
              <input 
                type="text" 
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3 px-6 text-sm font-bold focus:border-emerald-500 outline-none transition-all pr-12"
                placeholder="Ex: Pontal, SP"
              />
              <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </button>
            </div>
            <button 
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 rounded-2xl text-[11px] font-black transition-all shadow-md active:scale-95 uppercase tracking-widest hidden sm:block"
            >
              {loading ? '...' : 'BUSCAR'}
            </button>
          </form>

          {weatherData && (
            <button 
              onClick={handleDownloadPDF}
              className="bg-slate-800 hover:bg-black text-white px-6 py-3 rounded-2xl text-[10px] font-black transition-all shadow-lg active:scale-95 uppercase tracking-widest shrink-0"
            >
              RELATÓRIO
            </button>
          )}
        </div>
      </header>

      {weatherData?.isDemo && !loading && (
        <div className="bg-amber-500 px-4 py-2 text-center shadow-md relative z-40">
          <p className="text-white text-[10px] font-black uppercase tracking-[0.2em]">
            ⚠️ Modo Simulação: Adicione a API_KEY no Vercel para dados reais.
          </p>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 pt-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-48">
            <div className="w-16 h-16 border-4 border-slate-100 border-t-emerald-600 rounded-full animate-spin mb-8"></div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">Consultando Satélites...</p>
          </div>
        ) : weatherData && activeDay ? (
          <div className="animate-fade-in">
            <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-1.5 w-12 bg-emerald-500 rounded-full"></div>
                  <span className="text-[11px] font-black text-emerald-600 uppercase tracking-[0.3em]">Previsão Agro 15 Dias</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight">
                  {weatherData.city}, <span className="text-slate-400">{weatherData.state}</span>
                </h1>
              </div>

              {/* Calendário Consertado e Estilizado */}
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Ir para data específica:</span>
                <div className="relative group bg-white border-2 border-slate-100 p-3 rounded-2xl shadow-sm hover:border-emerald-500 transition-all flex items-center gap-3">
                   <CalendarIcon className="w-5 h-5 text-emerald-500" />
                   <input 
                     type="date" 
                     value={datePickerValue}
                     min={parseSafeDate(weatherData.forecast[0].date).toISOString().split('T')[0]}
                     max={parseSafeDate(weatherData.forecast[weatherData.forecast.length-1].date).toISOString().split('T')[0]}
                     onChange={handleDateChange}
                     className="bg-transparent border-none text-xs font-black text-slate-700 outline-none cursor-pointer uppercase tracking-tighter"
                   />
                </div>
              </div>
            </div>

            <div className="mb-20">
              <div className="flex items-center justify-between mb-8 px-2">
                <h3 className="text-[11px] font-black text-slate-300 uppercase tracking-[0.4em]">Ciclo Quinzenal</h3>
                <div className="flex gap-2 items-center">
                   <button onClick={() => setActiveDayIndex(p => Math.max(0, p-1))} disabled={activeDayIndex === 0} className="p-2 rounded-xl bg-white border border-slate-100 text-slate-400 disabled:opacity-20 hover:text-emerald-600 transition-all"><ChevronLeftIcon className="w-5 h-5"/></button>
                   <div className="w-16 text-center text-sm font-black text-emerald-600">{activeDayIndex + 1} / 15</div>
                   <button onClick={() => setActiveDayIndex(p => Math.min(weatherData.forecast.length-1, p+1))} disabled={activeDayIndex === weatherData.forecast.length-1} className="p-2 rounded-xl bg-white border border-slate-100 text-slate-400 disabled:opacity-20 hover:text-emerald-600 transition-all"><ChevronRightIcon className="w-5 h-5"/></button>
                </div>
              </div>
              
              <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-10 -mx-4 px-4 no-scrollbar scroll-smooth">
                {weatherData.forecast.map((day, idx) => (
                  <ForecastCard 
                    key={`${day.date}-${idx}`}
                    day={day}
                    isActive={activeDayIndex === idx}
                    onClick={() => setActiveDayIndex(idx)}
                    isToday={idx === 0}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-[40px] p-10 md:p-14 border border-slate-100 shadow-xl shadow-slate-100/50 relative overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between gap-10 mb-14">
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <SunriseIcon className="w-6 h-6 text-emerald-600" />
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Condições Detalhadas</span>
                    </div>
                    <p className="text-2xl font-semibold text-slate-700 leading-snug max-w-xl">
                      {activeDay.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-8xl font-black text-slate-900 tracking-tighter mb-2">{Math.round(activeDay.maxTemp)}°</div>
                    <span className="px-5 py-2 bg-emerald-50 text-emerald-700 rounded-2xl text-[11px] font-black uppercase tracking-widest">Mínima {Math.round(activeDay.minTemp)}°</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div className="p-8 bg-slate-50/50 rounded-[32px] border border-transparent hover:border-blue-100 transition-all">
                    <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-3">Chuva</div>
                    <div className="text-2xl font-black text-slate-900">{activeDay.precipitation}mm</div>
                    <div className="text-[10px] font-bold text-blue-500">{activeDay.probability}% Prob.</div>
                  </div>
                  <div className="p-8 bg-slate-50/50 rounded-[32px] border border-transparent hover:border-emerald-100 transition-all">
                    <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-3">Solo</div>
                    <div className="text-2xl font-black text-slate-900">{Math.round(activeDay.soilMoisture)}%</div>
                  </div>
                  <div className="p-8 bg-slate-50/50 rounded-[32px] border border-transparent hover:border-sky-100 transition-all">
                    <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-3">Umidade</div>
                    <div className="text-xl font-black text-slate-900">{activeDay.airHumidityMin}%-{activeDay.airHumidityMax}%</div>
                  </div>
                  <div className="p-8 bg-slate-50/50 rounded-[32px] border border-transparent hover:border-amber-100 transition-all">
                    <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-3">Lua</div>
                    <div className="text-xl font-black text-slate-900">{activeDay.moonPhase}</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] px-4">Insights de Manejo</h4>
                {weatherData.insights.map((insight, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-lg shadow-slate-100 hover:scale-[1.02] transition-transform">
                    <div className="flex items-center gap-4 mb-5">
                      <div className={`w-3 h-3 rounded-full ${insight.severity === 'warning' ? 'bg-amber-400' : insight.severity === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                      <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">{insight.title}</h5>
                    </div>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{insight.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default App;
