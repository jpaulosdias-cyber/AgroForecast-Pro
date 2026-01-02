
export interface WeatherForecast {
  date: string;
  minTemp: number;
  maxTemp: number;
  precipitation: number;
  probability: number;
  condition: string;
  description: string;
  uvIndex: number;
  soilMoisture: number;
  airHumidityMin: number;
  airHumidityMax: number;
  moonPhase: string;
  windSpeed: number;
  periods: {
    dawn: string;
    morning: string;
    afternoon: string;
    night: string;
  }
}

export interface AgroInsight {
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'success';
}

export interface WeatherData {
  city: string;
  state: string;
  forecast: WeatherForecast[];
  insights: AgroInsight[];
  summary: string;
  sources: { title: string; uri: string }[];
  isDemo?: boolean;
}
