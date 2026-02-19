import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { VaultDatabase, DatabaseRecord } from "@/lib/vaultStore";
import {
  parseNaturalLanguageQuery,
  executeQuery,
  detectFieldType,
  type QueryResult,
} from "./QueryProcessor";
import { analyzeDataset, recommendFieldPair } from "./GraphEngine";
import { ChartRenderer, MultiChartView } from "./ChartRenderer";
import variesLogo from "@/assets/varies-logo.png";

interface DashboardProps {
  database: VaultDatabase;
}

export function Dashboard({ database }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "query" | "analytics">("overview");
  const [queryInput, setQueryInput] = useState("");
  const [queryResults, setQueryResults] = useState<QueryResult[]>([]);
  const [selectedChartType, setSelectedChartType] = useState<string>("auto");

  const analysis = useMemo(() => analyzeDataset(database), [database]);
  const recommendation = useMemo(() => recommendFieldPair(database), [database]);

  const handleQuery = () => {
    if (!queryInput.trim()) return;

    const query = parseNaturalLanguageQuery(queryInput, database);
    if (!query) {
      alert("Could not parse query. Try: 'sum revenue', 'count categories', 'distribution of values'");
      return;
    }

    const result = executeQuery(query, database);
    setQueryResults([...queryResults, result]);
    setQueryInput("");
  };

  const handleClearQueries = () => {
    setQueryResults([]);
  };

  const stats = [
    { label: "Total Records", value: database.records.length },
    { label: "Fields", value: database.fields.length },
    { label: "Numeric Fields", value: analysis.numericFields.length },
    { label: "Categorical Fields", value: analysis.categoricalFields.length },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{database.name}</h2>
          <p className="text-sm text-muted-foreground">
            {database.department} • {database.records.length} records • {database.isPublic ? "Public" : "Personal"}
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="teller-card p-4"
          >
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold text-vault-gold">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {(["overview", "query", "analytics"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-medium transition-all border-b-2 ${
              activeTab === tab
                ? "border-primary text-vault-gold"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "overview" && "📊 Overview"}
            {tab === "query" && "🔍 Query Assistant"}
            {tab === "analytics" && "📈 Analytics"}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Data Table Preview */}
          <div className="teller-card">
            <h3 className="text-sm font-semibold text-vault-gold mb-4">Data Preview (First 5 Records)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">#</th>
                    {database.fields.map(f => (
                      <th key={f.name} className="px-3 py-2 text-left font-semibold text-muted-foreground">
                        {f.name} <span className="text-[10px] text-muted-foreground">({f.type})</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {database.records.slice(0, 5).map((row, i) => (
                    <tr key={i} className="border-b border-border hover:bg-secondary/20">
                      <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                      {database.fields.map(f => (
                        <td key={f.name} className="px-3 py-2 text-foreground truncate max-w-xs">
                          {String(row[f.name] ?? "—")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Analysis Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="teller-card">
              <h3 className="text-sm font-semibold text-vault-gold mb-3">Field Analysis</h3>
              <div className="space-y-2">
                {database.fields.map(field => {
                  const type = detectFieldType(database.records, field.name);
                  return (
                    <div key={field.name} className="text-xs">
                      <p className="font-medium text-foreground">{field.name}</p>
                      <p className="text-muted-foreground">Type: {type}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="teller-card">
              <h3 className="text-sm font-semibold text-vault-gold mb-3">Suggested Visualizations</h3>
              <div className="space-y-2">
                {analysis.suggestions.slice(0, 5).map((sugg, i) => (
                  <div
                    key={i}
                    className="text-xs p-2 rounded bg-secondary/30 border border-border"
                  >
                    <p className="font-medium text-foreground">{sugg.type}</p>
                    <p className="text-muted-foreground">{sugg.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Query Assistant Tab */}
      {activeTab === "query" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="teller-card">
            <h3 className="text-sm font-semibold text-vault-gold mb-4">Natural Language Query</h3>
            <p className="text-xs text-muted-foreground mb-3">
              Try queries like: "sum revenue", "count by category", "distribution of ages", "total by department"
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleQuery()}
                placeholder="Enter your query..."
                className="fluent-input flex-1 text-sm"
              />
              <button onClick={handleQuery} className="fluent-btn-primary text-sm">
                Search
              </button>
            </div>
          </div>

          {queryResults.length > 0 && (
            <div className="teller-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-vault-gold">Query Results</h3>
                <button
                  onClick={handleClearQueries}
                  className="text-xs text-accent hover:text-accent/80 transition-colors"
                >
                  Clear
                </button>
              </div>
              <MultiChartView queryResults={queryResults} />
            </div>
          )}
        </motion.div>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="teller-card">
            <h3 className="text-sm font-semibold text-vault-gold mb-4">Data Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Numeric Fields</p>
                <div className="space-y-1">
                  {analysis.numericFields.length > 0 ? (
                    analysis.numericFields.map(field => (
                      <div key={field} className="text-sm text-foreground">{field}</div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No numeric fields</p>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Categorical Fields</p>
                <div className="space-y-1">
                  {analysis.categoricalFields.length > 0 ? (
                    analysis.categoricalFields.map(field => (
                      <div key={field} className="text-sm text-foreground">{field}</div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No categorical fields</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {recommendation && (
            <div className="teller-card">
              <h3 className="text-sm font-semibold text-vault-gold mb-3">Recommended Analysis</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Based on your data, we recommend analyzing <strong>{recommendation.x}</strong> vs <strong>{recommendation.y}</strong>
              </p>
              <button
                onClick={() => {
                  const query = parseNaturalLanguageQuery(
                    `compare ${recommendation.x} and ${recommendation.y}`,
                    database
                  );
                  if (query) {
                    const result = executeQuery(query, database);
                    setQueryResults([result]);
                    setActiveTab("query");
                  }
                }}
                className="fluent-btn-primary text-sm"
              >
                Analyze
              </button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

