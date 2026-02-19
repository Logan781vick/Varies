import { VaultDatabase, DatabaseRecord } from "@/lib/vaultStore";

export interface PrintConfig {
  title: string;
  subtitle?: string;
  includeTimestamp: boolean;
  includePageNumbers: boolean;
  pageOrientation: "portrait" | "landscape";
}

const A4_WIDTH = 210; // mm
const A4_HEIGHT = 297; // mm
const MARGIN = 10; // mm

/**
 * Generate HTML for print preview
 */
export function generatePrintPreviewHTML(
  database: VaultDatabase,
  charts?: { title: string; html: string }[],
  summary?: string
): string {
  const timestamp = new Date().toLocaleString();
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>VARIES Report - ${database.name}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          @media print {
            body {
              background: white;
            }
            .no-print {
              display: none !important;
            }
            .page-break {
              page-break-after: always;
            }
            button, .button {
              display: none !important;
            }
          }
          
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f5f5f5;
            padding: 20px;
          }
          
          .print-container {
            max-width: 210mm;
            background: white;
            margin: 0 auto;
            padding: 20mm;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
          }
          
          .print-header {
            border-bottom: 3px solid #2b7a0b;
            padding-bottom: 15px;
            margin-bottom: 25px;
            text-align: center;
          }
          
          .print-header h1 {
            color: #2b7a0b;
            font-size: 24px;
            margin-bottom: 5px;
          }
          
          .print-header .meta {
            font-size: 12px;
            color: #666;
            display: flex;
            justify-content: space-around;
            margin-top: 10px;
            flex-wrap: wrap;
          }
          
          .meta-item {
            margin: 5px 10px;
          }
          
          .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          
          .section h2 {
            color: #2b7a0b;
            font-size: 16px;
            margin-bottom: 10px;
            border-left: 4px solid #2b7a0b;
            padding-left: 10px;
          }
          
          .summary-box {
            background: #f0f7f0;
            border-left: 4px solid #2b7a0b;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 4px;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            font-size: 12px;
          }
          
          th {
            background: #2b7a0b;
            color: white;
            padding: 8px;
            text-align: left;
            font-weight: 600;
          }
          
          td {
            border-bottom: 1px solid #ddd;
            padding: 8px;
          }
          
          tr:nth-child(even) {
            background: #f9f9f9;
          }
          
          .chart-container {
            margin: 20px 0;
            page-break-inside: avoid;
            border: 1px solid #ddd;
            padding: 10px;
            border-radius: 4px;
          }
          
          .chart-title {
            font-weight: 600;
            margin-bottom: 10px;
            color: #333;
          }
          
          .toolbar {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
            padding: 15px;
            background: #f9f9f9;
            border-radius: 4px;
            flex-wrap: wrap;
          }
          
          button {
            padding: 8px 16px;
            background: #2b7a0b;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            transition: background 0.3s;
          }
          
          button:hover {
            background: #1f5607;
          }
          
          .footer {
            margin-top: 40px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            font-size: 11px;
            color: #999;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="toolbar no-print">
          <button onclick="window.print()">🖨️ Print</button>
          <button onclick="downloadPDF()">📥 Download PDF</button>
          <button onclick="window.close()">✕ Close</button>
        </div>
        
        <div class="print-container">
          <div class="print-header">
            <h1>VARIES Analytics Report</h1>
            <div class="meta">
              <div class="meta-item"><strong>Database:</strong> ${database.name}</div>
              <div class="meta-item"><strong>Department:</strong> ${database.department}</div>
              <div class="meta-item"><strong>Records:</strong> ${database.records.length}</div>
              <div class="meta-item"><strong>Generated:</strong> ${timestamp}</div>
            </div>
          </div>
          
          ${summary ? `
            <div class="section">
              <h2>Summary</h2>
              <div class="summary-box">${summary}</div>
            </div>
          ` : ''}
          
          ${charts && charts.length > 0 ? `
            <div class="section">
              <h2>Data Visualizations</h2>
              ${charts.map(chart => `
                <div class="chart-container">
                  <div class="chart-title">${chart.title}</div>
                  ${chart.html}
                </div>
              `).join('')}
            </div>
          ` : ''}
          
          <div class="section">
            <h2>Data Table</h2>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  ${database.fields.map(f => `<th>${f.name}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${database.records.map((row, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    ${database.fields.map(f => `<td>${row[f.name] ?? ''}</td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="footer">
            <p>This is a confidential report generated by VARIES Vault System.</p>
            <p>© 2026 VARIES. All rights reserved.</p>
          </div>
        </div>
        
        <script>
          function downloadPDF() {
            alert('PDF export requires html2pdf library. Implement via: npm install html2pdf.js');
          }
        </script>
      </body>
    </html>
  `;
}

/**
 * Format data table for printing
 */
export function formatTableForPrint(
  records: DatabaseRecord[],
  fields: any[]
): string {
  const rows = records
    .map(
      (row, i) =>
        `<tr><td>${i + 1}</td>${fields.map(f => `<td>${row[f.name] ?? ''}</td>`).join('')}</tr>`
    )
    .join('');

  return `
    <table>
      <thead>
        <tr><th>#</th>${fields.map(f => `<th>${f.name}</th>`).join('')}</tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

/**
 * Generate statistics summary
 */
export function generateStatisticsSummary(
  database: VaultDatabase
): { label: string; value: string }[] {
  const stats: { label: string; value: string }[] = [
    {
      label: "Total Records",
      value: database.records.length.toString(),
    },
    {
      label: "Created",
      value: new Date(database.createdAt).toLocaleDateString(),
    },
    {
      label: "Status",
      value: database.isPublic ? "Public" : "Personal",
    },
    {
      label: "Fields",
      value: database.fields.length.toString(),
    },
  ];

  // Calculate field-specific stats
  database.fields.forEach(field => {
    if (field.type === "number") {
      const values = database.records
        .map(r => Number(r[field.name]))
        .filter(v => !isNaN(v));
      if (values.length > 0) {
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = sum / values.length;
        stats.push({
          label: `${field.name} (Avg)`,
          value: avg.toFixed(2),
        });
      }
    }
  });

  return stats;
}

/**
 * Sanitize HTML for safe display
 */
export function sanitizeHTML(html: string): string {
  const div = document.createElement('div');
  div.innerText = html;
  return div.innerHTML;
}

