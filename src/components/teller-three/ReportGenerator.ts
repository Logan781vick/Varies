import { VaultDatabase } from "@/lib/vaultStore";
import { QueryResult } from "./QueryProcessor";
import { generateStatisticsSummary } from "./PrintUtils";

export interface ReportConfig {
  title: string;
  includeStatistics: boolean;
  includeCharts: boolean;
  includeTable: boolean;
  includeInterpretation: boolean;
}

/**
 * Generate comprehensive report
 */
export function generateReport(
  database: VaultDatabase,
  queryResults?: QueryResult[],
  config?: Partial<ReportConfig>
): string {
  const finalConfig: ReportConfig = {
    title: `VARIES Report - ${database.name}`,
    includeStatistics: true,
    includeCharts: true,
    includeTable: true,
    includeInterpretation: true,
    ...config,
  };

  const timestamp = new Date().toLocaleString();
  const statistics = generateStatisticsSummary(database);

  let reportHTML = `
    <div class="report-container">
      <h1>${finalConfig.title}</h1>
      <p class="report-meta">Generated: ${timestamp}</p>
      <p class="report-meta">Database: ${database.name} | Department: ${database.department}</p>
  `;

  // Statistics section
  if (finalConfig.includeStatistics) {
    reportHTML += `
      <div class="report-section">
        <h2>Summary Statistics</h2>
        <table class="stats-table">
          <tr>
            ${statistics.map(s => `<td><strong>${s.label}</strong>: ${s.value}</td>`).join('')}
          </tr>
        </table>
      </div>
    `;
  }

  // Query results and charts
  if (finalConfig.includeCharts && queryResults && queryResults.length > 0) {
    reportHTML += `
      <div class="report-section">
        <h2>Analysis Results</h2>
    `;

    queryResults.forEach((result, idx) => {
      reportHTML += `
        <div class="query-result">
          <h3>Query ${idx + 1}: ${result.summary}</h3>
      `;

      if (finalConfig.includeInterpretation) {
        reportHTML += `
          <div class="interpretation">
            <p>${result.interpretation}</p>
          </div>
        `;
      }

      reportHTML += `</div>`;
    });

    reportHTML += `</div>`;
  }

  // Data table
  if (finalConfig.includeTable) {
    reportHTML += `
      <div class="report-section">
        <h2>Complete Data</h2>
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              ${database.fields.map(f => `<th>${f.name}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${database.records
              .map(
                (row, i) => `
              <tr>
                <td>${i + 1}</td>
                ${database.fields.map(f => `<td>${row[f.name] ?? ''}</td>`).join('')}
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  reportHTML += `</div>`;
  return reportHTML;
}

/**
 * Export report as text/markdown
 */
export function exportReportAsText(
  database: VaultDatabase,
  queryResults?: QueryResult[]
): string {
  const timestamp = new Date().toLocaleString();
  
  let text = `
================================================================================
                    VARIES ANALYTICS REPORT
================================================================================

Title: ${database.name}
Department: ${database.department}
Generated: ${timestamp}
Total Records: ${database.records.length}

================================================================================
                        SUMMARY STATISTICS
================================================================================

Fields: ${database.fields.length}
Status: ${database.isPublic ? "Public" : "Personal"}
Created: ${new Date(database.createdAt).toLocaleDateString()}

Numeric Fields:
${database.fields
  .filter(f => f.type === "number")
  .map(f => {
    const values = database.records
      .map(r => Number(r[f.name]))
      .filter(v => !isNaN(v));
    if (values.length === 0) return `  - ${f.name}: N/A`;
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    return `  - ${f.name}: Min=${min.toFixed(2)}, Max=${max.toFixed(2)}, Avg=${avg.toFixed(2)}`;
  })
  .join('\n')}

================================================================================
                        QUERY RESULTS
================================================================================

${queryResults
  ?.map(
    (result, idx) => `
Query ${idx + 1}: ${result.summary}
Interpretation: ${result.interpretation}
Chart Type: ${result.chartType}
Data Points: ${result.data.length}
`
  )
  .join('\n')}

================================================================================
                        DATA TABLE
================================================================================

${database.records
  .map(
    (row, i) => `
Record ${i + 1}:
${database.fields.map(f => `  ${f.name}: ${row[f.name] ?? 'N/A'}`).join('\n')}
`
  )
  .join('\n')}

================================================================================
                        END OF REPORT
================================================================================
`;

  return text;
}

/**
 * Create printable PDF-like HTML document
 */
export function generatePrintableHTML(
  database: VaultDatabase,
  queryResults?: QueryResult[]
): string {
  const timestamp = new Date().toLocaleString();

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>VARIES Report - ${database.name}</title>
      <style>
        @media print {
          body { margin: 0; padding: 0; }
          .page { page-break-after: always; }
          .no-print { display: none !important; }
          button { display: none !important; }
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          line-height: 1.6;
          color: #333;
          background: #f5f5f5;
        }
        
        .page {
          width: 210mm;
          height: 297mm;
          margin: 10mm auto;
          padding: 20mm;
          background: white;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        
        .header {
          border-bottom: 3px solid #2b7a0b;
          padding-bottom: 20px;
          margin-bottom: 30px;
          text-align: center;
        }
        
        h1 {
          color: #2b7a0b;
          font-size: 28px;
          margin-bottom: 10px;
        }
        
        .meta-info {
          font-size: 12px;
          color: #666;
          display: flex;
          justify-content: space-around;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }
        
        h2 {
          color: #2b7a0b;
          font-size: 18px;
          margin-top: 25px;
          margin-bottom: 15px;
          border-left: 4px solid #2b7a0b;
          padding-left: 10px;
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
          padding: 10px;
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
        
        .toolbar {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          padding: 15px;
          background: #f0f7f0;
          border-radius: 4px;
        }
        
        button {
          padding: 8px 16px;
          background: #2b7a0b;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }
        
        button:hover {
          background: #1f5607;
        }
        
        .footer {
          margin-top: 40px;
          padding-top: 15px;
          border-top: 1px solid #ddd;
          font-size: 10px;
          color: #999;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="toolbar no-print">
        <button onclick="window.print()">🖨️ Print</button>
        <button onclick="window.close()">✕ Close</button>
      </div>
      
      <div class="page">
        <div class="header">
          <h1>VARIES Analytics Report</h1>
          <div class="meta-info">
            <span><strong>Database:</strong> ${database.name}</span>
            <span><strong>Department:</strong> ${database.department}</span>
            <span><strong>Records:</strong> ${database.records.length}</span>
            <span><strong>Generated:</strong> ${timestamp}</span>
          </div>
        </div>
        
        <h2>Summary</h2>
        <p>This report contains a comprehensive analysis of the ${database.name} database including data visualizations, statistics, and trends.</p>
        
        <h2>Database Information</h2>
        <table>
          <tr>
            <th>Metric</th>
            <th>Value</th>
          </tr>
          <tr>
            <td>Total Records</td>
            <td>${database.records.length}</td>
          </tr>
          <tr>
            <td>Total Fields</td>
            <td>${database.fields.length}</td>
          </tr>
          <tr>
            <td>Created Date</td>
            <td>${new Date(database.createdAt).toLocaleDateString()}</td>
          </tr>
          <tr>
            <td>Status</td>
            <td>${database.isPublic ? "Public" : "Personal"}</td>
          </tr>
        </table>
        
        <h2>Field Types</h2>
        <table>
          <tr>
            <th>Field Name</th>
            <th>Type</th>
          </tr>
          ${database.fields.map(f => `
            <tr>
              <td>${f.name}</td>
              <td>${f.type}</td>
            </tr>
          `).join('')}
        </table>
        
        <h2>Data Records</h2>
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
        
        <div class="footer">
          <p>This is a confidential report generated by VARIES Analytics System.</p>
          <p>© 2026 VARIES. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

