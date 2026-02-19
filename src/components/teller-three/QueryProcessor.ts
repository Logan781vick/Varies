import { VaultDatabase, DatabaseRecord } from "@/lib/vaultStore";

export interface Query {
  type: "aggregate" | "comparison" | "frequency" | "time-series" | "distribution";
  field: string;
  operation: "sum" | "avg" | "count" | "min" | "max" | "frequency" | "cumulative";
  groupBy?: string;
  filterField?: string;
  filterValue?: any;
  result?: any;
}

export interface QueryResult {
  query: Query;
  chartType: string;
  data: any[];
  summary: string;
  interpretation: string;
}

/**
 * Detects field type from sample values
 */
export function detectFieldType(records: DatabaseRecord[], fieldName: string): "numeric" | "categorical" | "date" | "text" {
  if (records.length === 0) return "text";
  
  const samples = records.slice(0, Math.min(10, records.length)).map(r => r[fieldName]);
  const nonNullSamples = samples.filter(s => s != null);
  if (nonNullSamples.length === 0) return "text";

  const isNumeric = nonNullSamples.every(s => !isNaN(Number(s)));
  if (isNumeric) return "numeric";

  const isDate = nonNullSamples.every(s => !isNaN(Date.parse(String(s))));
  if (isDate) return "date";

  return "categorical";
}

/**
 * Parse natural language query into structured query
 */
export function parseNaturalLanguageQuery(input: string, db: VaultDatabase): Query | null {
  const lower = input.toLowerCase();

  // Sum/Total patterns
  if (lower.includes("total") || lower.includes("sum")) {
    const fieldMatch = extractFieldName(lower, db);
    if (fieldMatch) {
      return {
        type: "aggregate",
        field: fieldMatch,
        operation: "sum",
      };
    }
  }

  // Average patterns
  if (lower.includes("average") || lower.includes("avg") || lower.includes("mean")) {
    const fieldMatch = extractFieldName(lower, db);
    if (fieldMatch) {
      return {
        type: "aggregate",
        field: fieldMatch,
        operation: "avg",
      };
    }
  }

  // Count patterns
  if (lower.includes("count") || lower.includes("frequency") || lower.includes("how many")) {
    const fieldMatch = extractFieldName(lower, db);
    if (fieldMatch) {
      return {
        type: "frequency",
        field: fieldMatch,
        operation: "count",
      };
    }
  }

  // Cumulative patterns
  if (lower.includes("cumulative") || lower.includes("running total")) {
    const fieldMatch = extractFieldName(lower, db);
    if (fieldMatch) {
      return {
        type: "frequency",
        field: fieldMatch,
        operation: "cumulative",
      };
    }
  }

  // Distribution/Histogram patterns
  if (lower.includes("distribution") || lower.includes("histogram")) {
    const fieldMatch = extractFieldName(lower, db);
    if (fieldMatch) {
      return {
        type: "distribution",
        field: fieldMatch,
        operation: "count",
      };
    }
  }

  // Comparison patterns
  if (lower.includes("compare") || lower.includes("vs") || lower.includes("versus")) {
    return {
      type: "comparison",
      field: "",
      operation: "count",
    };
  }

  return null;
}

/**
 * Extract field name from natural language input
 */
function extractFieldName(input: string, db: VaultDatabase): string | null {
  for (const field of db.fields) {
    if (input.includes(field.name.toLowerCase())) {
      return field.name;
    }
  }
  return null;
}

/**
 * Execute query on database
 */
export function executeQuery(query: Query, db: VaultDatabase): QueryResult {
  let chartType = "bar";
  let data: any[] = [];
  let summary = "";
  let interpretation = "";

  if (query.type === "aggregate") {
    const numField = db.fields.find(f => f.name === query.field);
    if (!numField) return { query, chartType, data, summary, interpretation };

    const values = db.records
      .map(r => Number(r[query.field]))
      .filter(v => !isNaN(v));

    let result = 0;
    if (query.operation === "sum") {
      result = values.reduce((a, b) => a + b, 0);
      summary = `Total ${query.field}: ${result.toFixed(2)}`;
    } else if (query.operation === "avg") {
      result = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
      summary = `Average ${query.field}: ${result.toFixed(2)}`;
    } else if (query.operation === "max") {
      result = Math.max(...values);
      summary = `Maximum ${query.field}: ${result.toFixed(2)}`;
    } else if (query.operation === "min") {
      result = Math.min(...values);
      summary = `Minimum ${query.field}: ${result.toFixed(2)}`;
    }

    interpretation = `The ${query.operation} value of ${query.field} across all ${db.records.length} records is ${result.toFixed(2)}.`;
    chartType = "stat";
    data = [{ label: query.field, value: result }];
  }

  else if (query.type === "frequency") {
    const freq: Record<string, number> = {};
    db.records.forEach(r => {
      const val = String(r[query.field] || "Unknown");
      freq[val] = (freq[val] || 0) + 1;
    });

    data = Object.entries(freq).map(([name, count]) => ({ name, value: count }));
    chartType = query.operation === "cumulative" ? "line" : "bar";
    summary = `Frequency distribution of ${query.field}`;
    interpretation = `${Object.keys(freq).length} unique values found. Most common: ${Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0]}.`;

    if (query.operation === "cumulative") {
      let cumSum = 0;
      data = data.map(d => ({
        ...d,
        cumulative: (cumSum += d.value)
      }));
    }
  }

  else if (query.type === "distribution") {
    const values = db.records
      .map(r => Number(r[query.field]))
      .filter(v => !isNaN(v))
      .sort((a, b) => a - b);

    if (values.length === 0) return { query, chartType, data, summary, interpretation };

    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = Math.ceil(Math.sqrt(values.length));
    const binWidth = (max - min) / binCount || 1;

    const bins: Record<string, number> = {};
    for (let i = 0; i < binCount; i++) {
      const start = min + i * binWidth;
      const end = start + binWidth;
      const label = `${start.toFixed(1)}-${end.toFixed(1)}`;
      bins[label] = values.filter(v => v >= start && v < end).length;
    }

    data = Object.entries(bins).map(([range, count]) => ({ name: range, value: count }));
    chartType = "histogram";
    summary = `Distribution histogram of ${query.field}`;
    interpretation = `Data ranges from ${min.toFixed(2)} to ${max.toFixed(2)}. Most records fall in the ${Object.entries(bins).sort((a, b) => b[1] - a[1])[0]?.[0]} range.`;
  }

  else if (query.type === "comparison") {
    chartType = "bar";
    data = db.records.slice(0, 10).map((r, i) => ({
      name: `Record ${i + 1}`,
      ...Object.fromEntries(db.fields.filter(f => f.type === "number").map(f => [f.name, Number(r[f.name]) || 0]))
    }));
    summary = "Comparison of numeric fields";
    interpretation = "Multi-series comparison showing all numeric fields across records.";
  }

  return { query, chartType, data, summary, interpretation };
}

