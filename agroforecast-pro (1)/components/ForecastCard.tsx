
import React from 'react';
import { WeatherForecast } from '../types';
import { SunIcon, CloudIcon, RainIcon, DropletIcon } from './Icons';

interface Props {
  day: WeatherForecast;
  isActive: boolean;
  onClick: () => void;
  isToday?: boolean;
}

/**
 * Utilitário de data definitivo para evitar 'Invalid Date'
 * Converte formatos variados para um objeto Date válido.
 */
export const parseSafeDate = (dateInput: string | Date): Date => {
  if (!dateInput) return new Date();
  if (dateInput instanceof Date) return dateInput;

  let normalized = dateInput.trim();

  // Se estiver no formato brasileiro DD/MM/YYYY, converte para YYYY-MM-DD
  if (normalized.includes('/')) {
    const parts = normalized.split('/');
    if (parts.length === 3) {
      // Assume DD/MM/YYYY
      normalized = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }

  // Garante que o separador seja '-' e não '.' ou espaços
  normalized = normalized.replace(/\./g, '-');

  // Adiciona T12:00:00 para evitar que o fuso horário mude o dia (problema comum em JS)
  const finalStr = normalized.includes('T') ? normalized : `${normalized}T12:00:00`;
  const d = new Date(finalStr);
  
  return isNaN(d.getTime()) ? new Date() : d;
};

const ForecastCard: React.FC<Props> = ({ day, isActive, onClick, isToday }) => {
  const date = parseSafeDate(day.date);
  const formattedDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); 
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').toUpperCase();

  const getIcon = (condition: string) => {
    const cond = (condition || '').toLowerCase();
    if (cond.includes('chuva') || cond.includes('chuvoso') || cond.includes('pancadas')) return <RainIcon className="w-10 h-10" />;
    if (cond.includes('nublado')) return <CloudIcon className="w-10 h-10" />;
    return <SunIcon className="w-10 h-10" />;
  };

  return (
    <div 
      onClick={onClick}
      className={`
        flex-shrink-0 w-24 sm:w-28 pt-8 pb-4 px-2 rounded-3xl cursor-pointer transition-all duration-300 border relative flex flex-col items-center
        ${isActive 
          ? 'bg-white border-emerald-500 shadow-2xl shadow-emerald-200/40 -translate-y-2' 
          : 'bg-white border-slate-100 hover:border-emerald-200 hover:bg-white shadow-sm'}
      `}
    >
      {isToday && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-emerald-400 text-white text-[9px] font-black px-4 py-1.5 rounded-b-xl uppercase tracking-widest z-10 shadow-sm">
          Hoje
        </div>
      )}
      
      <div className={`text-center font-black text-[10px] tracking-widest mb-1 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
        {weekday}
      </div>
      <div className={`text-center mb-4 font-black text-sm ${isActive ? 'text-slate-800' : 'text-slate-700'}`}>
        {formattedDate}
      </div>
      
      <div className="flex justify-center mb-5 transform transition-transform group-hover:scale-110">
        {getIcon(day.condition)}
      </div>

      <div className="flex flex-col items-center gap-1 mb-3">
        <div className={`font-black text-xl leading-none ${isActive ? 'text-slate-900' : 'text-slate-800'}`}>
          {Math.round(day.maxTemp)}°
        </div>
        <div className={`text-[12px] font-bold ${isActive ? 'text-emerald-500' : 'text-slate-400'}`}>
          {Math.round(day.minTemp)}°
        </div>
      </div>

      <div className={`mt-auto flex items-center justify-center gap-1 text-[10px] font-black ${day.precipitation > 0 ? 'text-blue-500' : 'text-slate-300'}`}>
        <DropletIcon className="w-3 h-3" />
        <span>{day.precipitation.toFixed(1)}mm</span>
      </div>

      {isActive && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-emerald-500 rounded-b-3xl"></div>
      )}
    </div>
  );
};

export default ForecastCard;
