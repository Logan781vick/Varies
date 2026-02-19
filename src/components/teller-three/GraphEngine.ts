import { VaultDatabase, DatabaseRecord } from "@/lib/vaultStore";
import { Query, QueryResult } from "./QueryProcessor";

export interface ChartSuggestion {
  type: string;
  reason: string;
  suitable: boolean;
}

/**
 * Analyze dataset and suggest best chart types
 */
export function analyzeDataset(db: VaultDatabase): {
  numericFields: string[];
  categoricalFields: string[];
  dateFields: string[];
  suggestions: ChartSuggestion[];
} {
  const numericFields: string[] = [];
  const categoricalFields: string[] = [];
  const dateFields: string[] = [];
  const suggestions: ChartSuggestion[] = [];

  // Classify fields
  db.fields.forEach(field => {
    if (field.type === "number") {
      numericFields.push(field.name);
    } else if (field.type === "date") {
      dateFields.push(field.name);
    } else {
      categoricalFields.push(field.name);
    }
  });

  // Generate suggestions
  if (numericFields.length >= 2) {
    suggestions.push({
      type: "line",
      reason: "Multiple numeric fields suitable for time-series or trend analysis",
      suitable: true,
    });
    suggestions.push({
      type: "scatter",
      reason: "Good for showing relationships between numeric variables",
      suitable: true,
    });
  }

  if (categoricalFields.length > 0 && numericFields.length > 0) {
    suggestions.push({
      type: "bar",
      reason: "Excellent for comparing numeric values across categories",
      suitable: true,
    });
    suggestions.push({
      type: "column",
      reason: "Clear visualization of categorical data with numeric values",
      suitable: true,
    });
  }

  if (categoricalFields.length > 0) {
    suggestions.push({
      type: "pie",
      reason: "Good for showing proportion of categories",
      suitable: true,
    });
    suggestions.push({
      type: "donut",
      reason: "Similar to pie chart with cleaner center space",
      suitable: true,
    });
  }

  if (numericFields.length > 0) {
    suggestions.push({
      type: "histogram",
      reason: "Ideal for understanding distribution of numeric data",
      suitable: true,
    });
    suggestions.push({
      type: "box-plot",
      reason: "Shows quartiles and outliers in numeric data",
      suitable: true,
    });
  }

  if (dateFields.length > 0) {
    suggestions.push({
      type: "area",
      reason: "Perfect for time-based data visualization",
      suitable: true,
    });
  }

  return { numericFields, categoricalFields, dateFields, suggestions };
}

/**
 * Convert QueryResult to chart-ready data
 */
export function transformQueryResultToChartData(result: QueryResult): {
  chartType: string;
  canvasData: any;
  chartOptions: any;
} {
  const { data, chartType } = result;

  let canvasData: any = {};
  let chartOptions: any = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
      },
      title: {
        display: true,
        text: result.summary,
      },
    },
  };

  switch (chartType) {
    case "bar":
    case "column":
      canvasData = {
        labels: data.map(d => d.name),
        datasets: [
          {
            label: "Value",
            data: data.map(d => d.value),
            backgroundColor: "rgba(43, 122, 11, 0.6)",
            borderColor: "rgba(43, 122, 11, 1)",
            borderWidth: 1,
          },
        ],
      };
      chartOptions.indexAxis = chartType === "bar" ? "y" : "x";
      break;

    case "line":
    case "area":
      canvasData = {
        labels: data.map(d => d.name),
        datasets: [
          {
            label: "Data",
            data: data.map(d => d.value || d.cumulative || 0),
            borderColor: "rgba(43, 122, 11, 1)",
            backgroundColor:
              chartType === "area"
                ? "rgba(43, 122, 11, 0.2)"
                : "transparent",
            borderWidth: 2,
            fill: chartType === "area",
            pointRadius: 4,
            pointBackgroundColor: "rgba(43, 122, 11, 1)",
          },
        ],
      };
      break;

    case "pie":
    case "donut":
      canvasData = {
        labels: data.map(d => d.name),
        datasets: [
          {
            data: data.map(d => d.value),
            backgroundColor: [
              "rgba(43, 122, 11, 0.8)",
              "rgba(255, 159, 64, 0.8)",
              "rgba(54, 162, 235, 0.8)",
              "rgba(201, 203, 207, 0.8)",
              "rgba(75, 192, 192, 0.8)",
              "rgba(255, 99, 132, 0.8)",
            ],
            borderColor: [
              "rgba(43, 122, 11, 1)",
              "rgba(255, 159, 64, 1)",
              "rgba(54, 162, 235, 1)",
              "rgba(201, 203, 207, 1)",
              "rgba(75, 192, 192, 1)",
              "rgba(255, 99, 132, 1)",
            ],
            borderWidth: 1,
          },
        ],
      };
      if (chartType === "donut") {
        chartOptions.plugins.doughnut = { cutout: "50%" };
      }
      break;

    case "histogram":
      canvasData = {
        labels: data.map(d => d.name),
        datasets: [
          {
            label: "Frequency",
            data: data.map(d => d.value),
            backgroundColor: "rgba(43, 122, 11, 0.5)",
            borderColor: "rgba(43, 122, 11, 1)",
            borderWidth: 1,
          },
        ],
      };
      break;

    case "stat":
      // Single statistic
      canvasData = data[0];
      break;

    default:
      canvasData = { labels: [], datasets: [] };
  }

  return { chartType, canvasData, chartOptions };
}

/**
 * Recommend best field pair for visualization
 */
export function recommendFieldPair(
  db: VaultDatabase
): { x: string; y: string } | null {
  const numFields = db.fields.filter(f => f.type === "number").map(f => f.name);
  const catFields = db.fields.filter(f => f.type === "select" || f.type === "text").map(f => f.name);

  if (catFields.length > 0 && numFields.length > 0) {
    return {
      x: catFields[0],
      y: numFields[0],
    };
  }

  if (numFields.length >= 2) {
    return {
      x: numFields[0],
      y: numFields[1],
    };
  }

  return null;
}

