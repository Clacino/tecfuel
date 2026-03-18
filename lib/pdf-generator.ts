import { Platform } from "react-native";
import * as Sharing from "expo-sharing";
import type { FuelMeasurement, Asset, Settings } from "./types";
import { formatConsumption, formatDateTime } from "./calculations";

// PDF generation not supported in Expo Go - requires custom dev client
// For now, we'll throw an error on native platforms
let RNHTMLtoPDF: any = null;

export interface PDFReportOptions {
  asset: Asset;
  measurements: FuelMeasurement[];
  settings: Settings;
  stats: {
    avgConsumption: number;
    avgWithTecfuel: number;
    avgWithoutTecfuel: number;
    improvementPercentage: number;
    totalDistance: number;
    totalLiters: number;
  };
}

/**
 * Gera um relatório em PDF com as medições filtradas
 */
export async function generatePDFReport(options: PDFReportOptions): Promise<string> {
  if (Platform.OS === "web") {
    throw new Error("Geração de PDF não disponível na web. Use o app no dispositivo móvel.");
  }

  const { asset, measurements, settings, stats } = options;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
          padding: 40px;
          color: #11181C;
          line-height: 1.6;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #0a7ea4;
        }
        
        .header h1 {
          font-size: 32px;
          color: #0a7ea4;
          margin-bottom: 8px;
        }
        
        .header .subtitle {
          font-size: 18px;
          color: #687076;
        }
        
        .asset-info {
          background: #f5f5f5;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 30px;
        }
        
        .asset-info h2 {
          font-size: 24px;
          margin-bottom: 12px;
          color: #11181C;
        }
        
        .asset-info p {
          font-size: 14px;
          color: #687076;
          margin-bottom: 4px;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .stat-card {
          background: #ffffff;
          border: 2px solid #E5E7EB;
          border-radius: 12px;
          padding: 20px;
        }
        
        .stat-card .label {
          font-size: 12px;
          color: #687076;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        
        .stat-card .value {
          font-size: 28px;
          font-weight: bold;
          color: #11181C;
        }
        
        .stat-card.highlight {
          background: #0a7ea4;
          border-color: #0a7ea4;
        }
        
        .stat-card.highlight .label {
          color: rgba(255, 255, 255, 0.8);
        }
        
        .stat-card.highlight .value {
          color: #ffffff;
        }
        
        .measurements-section {
          margin-top: 40px;
        }
        
        .measurements-section h3 {
          font-size: 20px;
          margin-bottom: 20px;
          color: #11181C;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        
        table thead {
          background: #f5f5f5;
        }
        
        table th {
          text-align: left;
          padding: 12px;
          font-size: 12px;
          font-weight: 600;
          color: #687076;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        table td {
          padding: 12px;
          border-bottom: 1px solid #E5E7EB;
          font-size: 14px;
        }
        
        table tr:last-child td {
          border-bottom: none;
        }
        
        .badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          background: #22C55E;
          color: #ffffff;
        }
        
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #E5E7EB;
          text-align: center;
          font-size: 12px;
          color: #687076;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>FuelTracker</h1>
        <div class="subtitle">Relatório de Consumo de Combustível</div>
      </div>
      
      <div class="asset-info">
        <h2>${asset.name}</h2>
        <p><strong>Código:</strong> ${asset.code || "N/A"}</p>
        <p><strong>Tipo:</strong> ${asset.type}</p>
        <p><strong>Gerado em:</strong> ${formatDateTime(new Date())}</p>
      </div>
      
      <div class="stats-grid">
        <div class="stat-card highlight">
          <div class="label">Média Geral</div>
          <div class="value">${formatConsumption(stats.avgConsumption, settings.unit)}</div>
        </div>
        
        <div class="stat-card ${stats.improvementPercentage > 0 ? "highlight" : ""}">
          <div class="label">Melhoria com TECFUEL</div>
          <div class="value">${stats.improvementPercentage > 0 ? "+" : ""}${stats.improvementPercentage.toFixed(1)}%</div>
        </div>
        
        <div class="stat-card">
          <div class="label">Média com TECFUEL</div>
          <div class="value">${formatConsumption(stats.avgWithTecfuel, settings.unit)}</div>
        </div>
        
        <div class="stat-card">
          <div class="label">Média sem TECFUEL</div>
          <div class="value">${formatConsumption(stats.avgWithoutTecfuel, settings.unit)}</div>
        </div>
        
        <div class="stat-card">
          <div class="label">Distância Total</div>
          <div class="value">${stats.totalDistance.toFixed(0)} km</div>
        </div>
        
        <div class="stat-card">
          <div class="label">Combustível Total</div>
          <div class="value">${stats.totalLiters.toFixed(1)} L</div>
        </div>
      </div>
      
      <div class="measurements-section">
        <h3>Medições (${measurements.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Consumo</th>
              <th>Distância</th>
              <th>Litros</th>
              <th>TECFUEL</th>
            </tr>
          </thead>
          <tbody>
            ${measurements
              .map(
                (m) => `
              <tr>
                <td>${formatDateTime(m.date)}</td>
                <td><strong>${formatConsumption(m.consumption, settings.unit)}</strong></td>
                <td>${m.distance.toFixed(1)} km</td>
                <td>${m.liters.toFixed(2)} L</td>
                <td>${m.withTecfuel ? '<span class="badge">SIM</span>' : "Não"}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      
      <div class="footer">
        <p>Relatório gerado pelo FuelTracker</p>
        <p>© ${new Date().getFullYear()} - Controle de consumo para múltiplos ativos</p>
      </div>
    </body>
    </html>
  `;

  try {
    const result = await RNHTMLtoPDF.convert({
      html,
      fileName: `FuelTracker_${asset.name.replace(/\s+/g, "_")}_${Date.now()}`,
      directory: "Documents",
    });

    return result.filePath!;
  } catch (error) {
    console.error("Erro ao gerar PDF:", error);
    throw new Error("Falha ao gerar relatório PDF");
  }
}

/**
 * Compartilha o PDF gerado
 */
export async function sharePDF(filePath: string): Promise<void> {
  const isAvailable = await Sharing.isAvailableAsync();
  
  if (!isAvailable) {
    throw new Error("Compartilhamento não disponível neste dispositivo");
  }

  await Sharing.shareAsync(filePath, {
    mimeType: "application/pdf",
    dialogTitle: "Compartilhar Relatório",
  });
}
