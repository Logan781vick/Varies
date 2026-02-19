import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getAllDatabases, type VaultUser, type VaultDatabase } from "@/lib/vaultStore";
import variesLogo from "@/assets/varies-logo.png";

interface TellerThreeProps {
  user: VaultUser;
  onNavigate: (dest: "teller2" | "logout") => void;
  theme: "light" | "dark";
  onThemeToggle: () => void;
}

const TellerThree = ({ user, onNavigate, theme, onThemeToggle }: TellerThreeProps) => {
  const databases = getAllDatabases();
  const [selectedDb, setSelectedDb] = useState<VaultDatabase | null>(databases[0] || null);
  const [activeView, setActiveView] = useState<"table" | "chart" | "print">("table");
  const [selectedChartField, setSelectedChartField] = useState<string>("");
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (!printRef.current) return;
    const printWindow = window.open("", "", "width=1200,height=800");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>VARIES Database Report - ${selectedDb?.name}</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto; margin: 20px; background: #fff; color: #333; }
              h1, h2 { color: #2b7a0b; margin-top: 30px; margin-bottom: 15px; }
              .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2b7a0b; padding-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
              th { background: #f5f5f5; font-weight: bold; }
              tr:nth-child(even) { background: #f9f9f9; }
              .info-box { background: #f0f7f0; border-left: 4px solid #2b7a0b; padding: 15px; margin: 15px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>VARIES Database Report</h1>
              <p>Database: <strong>${selectedDb?.name}</strong></p>
              <p>Department: <strong>${selectedDb?.department}</strong></p>
              <p>Generated: <strong>${new Date().toLocaleString()}</strong></p>
            </div>
      `);
      
      if (printRef.current) {
        printWindow.document.write(printRef.current.innerHTML);
      }
      
      printWindow.document.write(`
            <div class="info-box">
              <h2>Summary</h2>
              <p>Total Records: <strong>${selectedDb?.records.length}</strong></p>
              <p>Database Created: <strong>${new Date(selectedDb?.createdAt || "").toLocaleDateString()}</strong></p>
              <p>Status: <strong>${selectedDb?.isPublic ? "Public" : "Personal"}</strong></p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => { printWindow.print(); }, 250);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className="w-64 flex-shrink-0 border-r border-border bg-card flex flex-col"
      >
        <div className="p-4 border-b border-border flex items-center gap-3">
          <img src={variesLogo} alt="VARIES" className="w-8 h-8 rounded-lg" />
          <div>
            <h2 className="text-sm font-bold text-vault-gold">Teller Three</h2>
            <p className="text-xs text-muted-foreground">Analytics & Reports</p>
          </div>
        </div>

        <div className="p-4 border-b border-border">
          <p className="text-xs text-muted-foreground">Analyst</p>
          <p className="text-sm font-semibold text-foreground">{user.username}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Databases
          </p>
          {databases.length === 0 && (
            <p className="px-3 py-4 text-xs text-muted-foreground text-center">No databases found</p>
          )}
          {databases.map((db) => (
            <button
              key={db.id}
              onClick={() => setSelectedDb(db)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                selectedDb?.id === db.id
                  ? "bg-primary/10 text-vault-gold border border-primary/20"
                  : "text-secondary-foreground hover:bg-secondary"
              }`}
            >
              <p className="truncate font-medium">{db.name}</p>
              <p className="text-[10px] text-muted-foreground">{db.department}</p>
            </button>
          ))}
        </div>

        <div className="p-3 border-t border-border space-y-2">
          <button
            onClick={handlePrint}
            disabled={!selectedDb}
            className="fluent-btn-primary w-full text-xs disabled:opacity-50"
          >
            🖨️ Print
          </button>
          <button onClick={() => onNavigate("teller2")} className="fluent-btn-secondary w-full text-xs">
            ✏️ Editor (Teller 2)
          </button>
          <button
            onClick={onThemeToggle}
            className="fluent-btn-secondary w-full text-xs"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? "☀️" : "🌙"} Theme
          </button>
          <button
            onClick={() => onNavigate("logout")}
            className="w-full text-xs text-muted-foreground hover:text-accent transition-colors py-2"
          >
            🔒 Lock Vault
          </button>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedDb ? (
          <>
            {/* View Tabs */}
            <div className="flex gap-2 mb-6 border-b border-border">
              {(["table", "chart", "print"] as const).map(view => (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`px-4 py-3 text-sm font-medium transition-all border-b-2 ${
                    activeView === view
                      ? "border-primary text-vault-gold"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {view === "table" && "📋 Table"}
                  {view === "chart" && "📊 Chart"}
                  {view === "print" && "🖨️ Print Preview"}
                </button>
              ))}
            </div>

            {/* Table View */}
            {activeView === "table" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-secondary/50">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">#</th>
                          {selectedDb.fields.map((f) => (
                            <th
                              key={f.name}
                              className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground"
                            >
                              {f.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedDb.records.map((row, i) => (
                          <tr key={i} className="border-t border-border hover:bg-secondary/20 transition-colors">
                            <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                            {selectedDb.fields.map((f) => (
                              <td key={f.name} className="px-4 py-3 text-foreground">
                                {String(row[f.name] ?? "")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Chart View */}
            {activeView === "chart" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {/* Field Selector */}
                <div className="flex gap-3">
                  <select
                    value={selectedChartField}
                    onChange={(e) => setSelectedChartField(e.target.value)}
                    className="fluent-input max-w-xs text-sm"
                  >
                    <option value="">Select a field to visualize...</option>
                    {selectedDb.fields
                      .filter((f) => f.type === "number")
                      .map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name} (Numerical)
                        </option>
                      ))}
                  </select>
                </div>

                {selectedChartField ? (
                  <div className="rounded-xl border border-border p-6 bg-card">
                    <h3 className="text-lg font-semibold text-foreground mb-6">
                      {selectedChartField} Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart
                        data={selectedDb.records.map((r, idx) => ({
                          ...r,
                          _index: idx + 1,
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                        <XAxis
                          dataKey="_index"
                          stroke="currentColor"
                          label={{ value: "Record #", position: "insideBottomRight", offset: -5 }}
                          style={{ fontSize: "12px", opacity: 0.6 }}
                        />
                        <YAxis stroke="currentColor" style={{ fontSize: "12px", opacity: 0.6 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--card)",
                            border: "1px solid var(--border)",
                            borderRadius: "8px",
                            color: "var(--foreground)",
                          }}
                          formatter={(value) => [value, selectedChartField]}
                        />
                        <Legend />
                        <Bar dataKey={selectedChartField} fill="#2b7a0b" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-6 pt-4 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        Total Records: {selectedDb.records.length} • Average:{" "}
                        {(
                          selectedDb.records.reduce((sum, r) => sum + (Number(r[selectedChartField]) || 0), 0) /
                          selectedDb.records.length
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border p-12 text-center bg-secondary/30">
                    <p className="text-muted-foreground">Select a numerical field to view its distribution chart</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Print Preview View */}
            {activeView === "print" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex gap-3 mb-4">
                  <button onClick={handlePrint} className="fluent-btn-primary text-sm">
                    🖨️ Print Now
                  </button>
                </div>
                <div
                  ref={printRef}
                  className="bg-white p-8 rounded-lg border border-border max-w-4xl mx-auto"
                  style={{ fontFamily: "system-ui" }}
                >
                  <div className="text-center border-b-2 border-primary pb-6 mb-6">
                    <h1 className="text-2xl font-bold text-vault-gold">{selectedDb.name}</h1>
                    <p className="text-sm text-muted-foreground">
                      {selectedDb.department} • {selectedDb.records.length} records
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Generated: {new Date().toLocaleString()}
                    </p>
                  </div>

                  <div className="space-y-8">
                    {/* Summary Stats */}
                    <div>
                      <h2 className="text-lg font-bold text-vault-gold mb-4">Summary</h2>
                      <table className="w-full text-sm border-collapse">
                        <tr className="border-b border-border">
                          <td className="py-2 px-2 font-medium">Total Records</td>
                          <td className="py-2 px-2 text-right">{selectedDb.records.length}</td>
                        </tr>
                        <tr className="border-b border-border">
                          <td className="py-2 px-2 font-medium">Fields</td>
                          <td className="py-2 px-2 text-right">{selectedDb.fields.length}</td>
                        </tr>
                        <tr className="border-b border-border">
                          <td className="py-2 px-2 font-medium">Created</td>
                          <td className="py-2 px-2 text-right">
                            {new Date(selectedDb.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 px-2 font-medium">Status</td>
                          <td className="py-2 px-2 text-right">
                            {selectedDb.isPublic ? "Public" : "Personal"}
                          </td>
                        </tr>
                      </table>
                    </div>

                    {/* Data Table */}
                    <div>
                      <h2 className="text-lg font-bold text-vault-gold mb-4">Data Table</h2>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border-collapse border border-gray-300">
                          <thead>
                            <tr className="bg-gray-100">
                              <th className="border border-gray-300 px-2 py-1">#</th>
                              {selectedDb.fields.map((f) => (
                                <th key={f.name} className="border border-gray-300 px-2 py-1 text-left">
                                  {f.name}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {selectedDb.records.map((row, i) => (
                              <tr key={i}>
                                <td className="border border-gray-300 px-2 py-1">{i + 1}</td>
                                {selectedDb.fields.map((f) => (
                                  <td key={f.name} className="border border-gray-300 px-2 py-1">
                                    {String(row[f.name] ?? "")}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-muted-foreground">Select a database to view data.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TellerThree;
