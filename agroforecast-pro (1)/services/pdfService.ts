
import { jsPDF } from "jspdf";
import { WeatherData } from "../types";
import { parseSafeDate } from "../components/ForecastCard";

export const generateForecastPDF = (data: WeatherData) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  const COLORS = {
    EMERALD: [6, 78, 59] as [number, number, number],
    TEXT_MAIN: [30, 41, 59] as [number, number, number],
    TEXT_MUTED: [100, 116, 139] as [number, number, number],
    BLUE: [37, 99, 235] as [number, number, number],
    RED: [220, 38, 38] as [number, number, number],
    GOLD: [184, 134, 11] as [number, number, number], 
    BORDER: [226, 232, 240] as [number, number, number],
    GRAY: [156, 163, 175] as [number, number, number],
  };

  const drawHeader = () => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...COLORS.TEXT_MAIN);
    doc.text("Previsão do tempo Agro 15 dias", pageWidth / 2, 18, { align: "center" });

    doc.setFontSize(26);
    doc.setTextColor(...COLORS.EMERALD);
    doc.text(`${data.city} - ${data.state}`, pageWidth / 2, 30, { align: "center" });

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...COLORS.TEXT_MUTED);
    const now = new Date();
    const dateStr = `Relatório gerado em ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
    doc.text(dateStr, pageWidth / 2, 37, { align: "center" });

    doc.setDrawColor(...COLORS.BORDER);
    doc.setLineWidth(0.5);
    doc.line(20, 42, pageWidth - 20, 42);
  };

  const drawWeatherIcon = (x: number, y: number, condition: string, size: number = 5) => {
    const cond = (condition || '').toLowerCase();
    doc.setLineWidth(0.2);
    
    if (cond.includes("chuva") || cond.includes("pancadas") || cond.includes("chuvoso")) {
      doc.setFillColor(180, 180, 180);
      doc.ellipse(x, y, size, size * 0.75, 'F');
      doc.ellipse(x - (size * 0.5), y + (size * 0.25), size * 0.75, size * 0.5, 'F');
      doc.ellipse(x + (size * 0.5), y + (size * 0.25), size * 0.75, size * 0.5, 'F');
      doc.setDrawColor(...COLORS.BLUE);
      doc.line(x - (size * 0.25), y + size, x - (size * 0.5), y + (size * 1.5));
      doc.line(x + (size * 0.25), y + size, x, y + (size * 1.5));
    } else if (cond.includes("nublado") || cond.includes("nuvens") || cond.includes("estável")) {
      doc.setFillColor(220, 220, 220);
      doc.ellipse(x, y, size, size * 0.75, 'F');
      doc.ellipse(x - (size * 0.5), y + (size * 0.25), size * 0.75, size * 0.5, 'F');
      if (cond.includes("sol")) {
        doc.setFillColor(255, 191, 36);
        doc.circle(x + (size * 0.5), y - (size * 0.5), size * 0.6, 'F');
      }
    } else {
      doc.setFillColor(255, 191, 36);
      doc.circle(x, y, size, 'F');
      doc.setDrawColor(255, 191, 36);
      for(let i=0; i<8; i++) {
        const angle = (i * 45) * (Math.PI/180);
        doc.line(x + Math.cos(angle)*(size * 1.2), y + Math.sin(angle)*(size * 1.2), x + Math.cos(angle)*(size * 1.8), y + Math.sin(angle)*(size * 1.8));
      }
    }
  };

  const drawCustomArrow = (x: number, y: number, color: [number, number, number], direction: 'up' | 'down') => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.6);
    if (direction === 'down') {
      doc.line(x, y - 2, x, y + 2);
      doc.line(x - 1, y, x, y + 2);
      doc.line(x + 1, y, x, y + 2);
    } else {
      doc.line(x, y + 2, x, y - 2);
      doc.line(x - 1, y, x, y - 2);
      doc.line(x + 1, y, x, y - 2);
    }
  };

  drawHeader();
  let currentY = 55;

  data.forecast.forEach((day) => {
    if (currentY > 210) {
      doc.addPage();
      drawHeader();
      currentY = 55;
    }

    const startY = currentY;
    const dateObj = parseSafeDate(day.date);

    doc.setDrawColor(230, 230, 230);
    doc.setFillColor(245, 245, 245);
    doc.circle(18, startY + 6, 9, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...COLORS.TEXT_MAIN);
    doc.text(dateObj.getDate().toString().padStart(2, '0'), 18, startY + 8, { align: "center" });
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.TEXT_MUTED);
    doc.text(dateObj.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').toLowerCase(), 18, startY + 13, { align: "center" });

    drawWeatherIcon(42, startY + 6, day.condition, 6);

    drawCustomArrow(60, startY + 3, COLORS.BLUE, 'down');
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.TEXT_MAIN);
    doc.text(`${Math.round(day.minTemp)}°`, 65, startY + 5);

    drawCustomArrow(60, startY + 13, COLORS.RED, 'up');
    doc.text(`${Math.round(day.maxTemp)}°`, 65, startY + 15);

    doc.setFillColor(...COLORS.BLUE);
    doc.circle(82, startY + 3, 1, 'F');
    doc.circle(82, startY + 7, 1, 'F');
    doc.circle(82, startY + 11, 1, 'F');
    doc.setFontSize(11);
    doc.text(`${day.probability}%`, 81, startY + 16, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    const splitDesc = doc.splitTextToSize(day.description || '', 95);
    doc.text(splitDesc, 95, startY + 6);

    const indicatorY = startY + 28;
    const drawIndicator = (x: number, label: string, value: string, barColor: [number, number, number]) => {
      doc.setFillColor(...barColor);
      doc.rect(x, indicatorY - 4, 1.5, 18, 'F');
      doc.setFontSize(8.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...COLORS.TEXT_MUTED);
      doc.text(label, x + 4, indicatorY + 1);
      doc.setFontSize(11);
      doc.setTextColor(...COLORS.TEXT_MAIN);
      doc.text(value, x + 4, indicatorY + 9);
    };

    drawIndicator(20, "CHUVA", `${day.precipitation.toFixed(1)}mm - ${day.probability}%`, COLORS.GRAY);
    drawIndicator(72, "UMIDADE SOLO", `${Math.round(day.soilMoisture)}%`, COLORS.GOLD);
    drawIndicator(128, "UMIDADE AR", `${day.airHumidityMin}% - ${day.airHumidityMax}%`, COLORS.BLUE);
    drawIndicator(180, "LUA", day.moonPhase || '', COLORS.GRAY);

    const periodY = startY + 62;
    const periodXStart = 45;
    const periodGap = 40;

    const periodsData = [
      { label: 'Madrugada', condition: day.periods?.dawn || 'Estável' },
      { label: 'Manhã', condition: day.periods?.morning || 'Sol' },
      { label: 'Tarde', condition: day.periods?.afternoon || 'Nuvens' },
      { label: 'Noite', condition: day.periods?.night || 'Limpo' }
    ];

    periodsData.forEach((p, i) => {
      const px = periodXStart + (i * periodGap);
      drawWeatherIcon(px, periodY - 7, p.condition, 6);
      
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...COLORS.TEXT_MAIN);
      doc.text(p.label, px, periodY + 5, { align: "center" });
      
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...COLORS.TEXT_MUTED);
      doc.text(p.condition, px, periodY + 10, { align: "center" });
    });

    doc.setDrawColor(245, 245, 245);
    doc.setLineWidth(0.3);
    doc.line(15, startY + 80, pageWidth - 15, startY + 80);
    
    currentY += 88;
  });

  if (data.insights && data.insights.length > 0) {
    if (currentY > 220) {
      doc.addPage();
      drawHeader();
      currentY = 50;
    }
    currentY += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...COLORS.EMERALD);
    doc.text("INSIGHTS ESTRATÉGICOS", 15, currentY);
    currentY += 12;
    data.insights.forEach(insight => {
      doc.setFontSize(11);
      doc.setTextColor(...COLORS.TEXT_MAIN);
      doc.text(`• ${insight.title}: `, 15, currentY);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...COLORS.TEXT_MUTED);
      const insightDesc = doc.splitTextToSize(insight.description, pageWidth - 75);
      doc.text(insightDesc, 65, currentY);
      currentY += (insightDesc.length * 5) + 3;
    });
  }

  doc.save(`Relatorio_Agro_Full_${data.city}.pdf`);
};
