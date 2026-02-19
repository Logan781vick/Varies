import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { VaultDatabase } from "@/lib/vaultStore";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area, ScatterChart, Scatter, HistogramChart, Histogram,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { transformQueryResultToChartData } from "./GraphEngine";
import { QueryResult } from "./QueryProcessor";

interface ChartRendererProps {
  queryResult: QueryResult;
  height?: number;
}

const CHART_COLORS = [
  "#2b7a0b", // gold/green
  "#ff9f40",
  "#36a2eb",
  "#cc4749",
  "#4bc0c0",
  "#ff6384",
  "#c9cbcf",
  "#ffcd56",
];

export function ChartRenderer({ queryResult, height = 300 }: ChartRendererProps) {
  const { chartType, canvasData } = transformQueryResultToChartData(queryResult);

  const commonProps = {
    data: canvasData.labels ? { labels: canvasData.labels, datasets: [{ data: canvasData.datasets?.[0]?.data || [] }] } : canvasData,
    height,
    margin: { top: 20, right: 30, left: 20, bottom: 20 },
  };

  switch (chartType) {
    case "bar":
      return (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={canvasData.labels ? queryResult.data : []}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(222, 44%, 11%)", border: "1px solid hsl(222, 20%, 20%)", borderRadius: 8 }}
              labelStyle={{ color: "hsl(210, 40%, 96%)" }}
            />
            <Legend />
            <Bar dataKey="value" fill="hsl(43, 85%, 55%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );

    case "line":
      return (
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={queryResult.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(222, 44%, 11%)", border: "1px solid hsl(222, 20%, 20%)", borderRadius: 8 }}
              labelStyle={{ color: "hsl(210, 40%, 96%)" }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              stroke="hsl(43, 85%, 55%)"
              strokeWidth={2}
              dot={{ fill: "hsl(43, 85%, 55%)" }}
            />
            {queryResult.data[0]?.cumulative && (
              <Line
                type="monotone"
                dataKey="cumulative"
                stroke="hsl(210, 100%, 50%)"
                strokeWidth={2}
                dot={{ fill: "hsl(210, 100%, 50%)" }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      );

    case "area":
      return (
        <ResponsiveContainer width="100%" height={height}>
          <AreaChart data={queryResult.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(222, 44%, 11%)", border: "1px solid hsl(222, 20%, 20%)", borderRadius: 8 }}
              labelStyle={{ color: "hsl(210, 40%, 96%)" }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="value"
              fill="rgba(43, 122, 11, 0.3)"
              stroke="hsl(43, 85%, 55%)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      );

    case "scatter":
      return (
        <ResponsiveContainer width="100%" height={height}>
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(222, 44%, 11%)", border: "1px solid hsl(222, 20%, 20%)", borderRadius: 8 }}
            />
            <Scatter name="Data" data={queryResult.data} fill="hsl(43, 85%, 55%)" />
          </ScatterChart>
        </ResponsiveContainer>
      );

    case "pie":
    case "donut":
      return (
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={queryResult.data}
              cx="50%"
              cy="50%"
              innerRadius={chartType === "donut" ? 60 : 0}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
            >
              {queryResult.data.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "hsl(222, 44%, 11%)", border: "1px solid hsl(222, 20%, 20%)", borderRadius: 8 }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );

    case "histogram":
      return (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={queryResult.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }} angle={-45} textAnchor="end" />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: "hsl(222, 44%, 11%)", border: "1px solid hsl(222, 20%, 20%)", borderRadius: 8 }}
            />
            <Bar dataKey="value" fill="hsl(43, 85%, 55%)" />
          </BarChart>
        </ResponsiveContainer>
      );

    case "stat":
      return (
        <div className="stat-display">
          <div className="stat-value">{canvasData.value?.toFixed(2)}</div>
          <div className="stat-label">{canvasData.label}</div>
        </div>
      );

    default:
      return <div className="text-muted-foreground">Unsupported chart type: {chartType}</div>;
  }
}

/**
 * Multi-chart view showing multiple visualizations
 */
export function MultiChartView({ queryResults }: { queryResults: QueryResult[] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {queryResults.map((result, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="teller-card"
        >
          <h4 className="text-sm font-semibold text-vault-gold mb-4">{result.summary}</h4>
          <ChartRenderer queryResult={result} height={280} />
          <p className="text-xs text-muted-foreground mt-3">{result.interpretation}</p>
        </motion.div>
      ))}
    </div>
  );
}

