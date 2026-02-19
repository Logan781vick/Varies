import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { institutionTemplates, type Department, type FieldDef } from "@/lib/institutionDepartments";
import {
  type VaultUser,
  type VaultDatabase,
  type DatabaseRecord,
  createDatabase,
  updateDatabase,
  getAllDatabases,
  deleteDatabase,
} from "@/lib/vaultStore";
import variesLogo from "@/assets/varies-logo.png";

interface TellerTwoProps {
  user: VaultUser;
  onNavigate: (dest: "teller3" | "logout") => void;
  theme: "light" | "dark";
  onThemeToggle: () => void;
}

const TellerTwo = ({ user, onNavigate, theme, onThemeToggle }: TellerTwoProps) => {
  const instType = user.institutionType || "";
  const template = institutionTemplates[instType];
  const departments = template?.departments || [];

  const [activeDept, setActiveDept] = useState<Department | null>(departments[0] || null);
  const [databases, setDatabases] = useState<VaultDatabase[]>(getAllDatabases);
  const [editingDb, setEditingDb] = useState<VaultDatabase | null>(null);
  const [newRow, setNewRow] = useState<DatabaseRecord>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDbName, setNewDbName] = useState("");
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldType, setNewFieldType] = useState<string>("text");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);
  const [editingFieldType, setEditingFieldType] = useState<string>("text");
  const [editingCellRow, setEditingCellRow] = useState<number | null>(null);
  const [editingCellField, setEditingCellField] = useState<string | null>(null);
  const [editingCellValue, setEditingCellValue] = useState<any>(null);
  const [deleteConfirmDb, setDeleteConfirmDb] = useState<VaultDatabase | null>(null);

  const currentDb = useMemo(() => {
    if (editingDb) return editingDb;
    if (!activeDept) return null;
    return databases.find((d) => d.department === activeDept.name) || null;
  }, [editingDb, activeDept, databases]);

  const activeFields: FieldDef[] = activeDept?.fields || currentDb?.fields as FieldDef[] || [];

  const handleCreateDb = () => {
    if (!activeDept && !newDbName.trim()) return;
    const db: VaultDatabase = {
      id: Date.now().toString(),
      name: newDbName,
      department: activeDept?.name || "Personal",
      institutionType: instType,
      createdAt: new Date().toISOString(),
      isPublic: false,
      records: [],
      fields: activeDept?.fields || [],
    };
    createDatabase(db);
    setDatabases(getAllDatabases());
    setEditingDb(db);
    setShowCreateModal(false);
    setNewDbName("");
  };

  const handleAddField = () => {
    if (!newFieldName.trim() || !currentDb) return;
    const opts = newFieldType === "select" ? newFieldOptions.split(",").map(o => o.trim()).filter(Boolean) : undefined;
    const newField: FieldDef = {
      name: newFieldName,
      type: newFieldType as any,
      options: opts,
    };
    const updated = [...(currentDb.fields || []), newField];
    updateDatabase(currentDb.id, currentDb.records, updated);
    setEditingDb({ ...currentDb, fields: updated });
    setDatabases(getAllDatabases());
    setShowFieldModal(false);
    setNewFieldName("");
    setNewFieldType("text");
    setNewFieldOptions("");
  };

  const handleAddRow = () => {
    if (!currentDb) return;
    const updated = [...currentDb.records, { ...newRow }];
    updateDatabase(currentDb.id, updated);
    setEditingDb({ ...currentDb, records: updated });
    setDatabases(getAllDatabases());
    setNewRow({});
  };

  const handleDeleteRow = (index: number) => {
    if (!currentDb) return;
    const updated = currentDb.records.filter((_, i) => i !== index);
    updateDatabase(currentDb.id, updated);
    setEditingDb({ ...currentDb, records: updated });
    setDatabases(getAllDatabases());
  };

  const handleEditFieldType = (fieldIndex: number) => {
    if (!currentDb) return;
    const field = currentDb.fields[fieldIndex];
    setEditingFieldIndex(fieldIndex);
    setEditingFieldType(field.type);
  };

  const handleSaveFieldType = () => {
    if (editingFieldIndex === null || !currentDb) return;
    const updated = [...currentDb.fields];
    updated[editingFieldIndex].type = editingFieldType as any;
    updateDatabase(currentDb.id, currentDb.records, updated);
    setEditingDb({ ...currentDb, fields: updated });
    setDatabases(getAllDatabases());
    setEditingFieldIndex(null);
  };

  const handleEditCell = (rowIndex: number, fieldName: string) => {
    if (!currentDb) return;
    setEditingCellRow(rowIndex);
    setEditingCellField(fieldName);
    setEditingCellValue(currentDb.records[rowIndex][fieldName]);
  };

  const handleSaveCell = () => {
    if (editingCellRow === null || !editingCellField || !currentDb) return;
    const updated = [...currentDb.records];
    updated[editingCellRow] = {
      ...updated[editingCellRow],
      [editingCellField]: editingCellValue,
    };
    updateDatabase(currentDb.id, updated);
    setEditingDb({ ...currentDb, records: updated });
    setDatabases(getAllDatabases());
    setEditingCellRow(null);
    setEditingCellField(null);
    setEditingCellValue(null);
  };

  const handleConfirmDeleteDb = () => {
    if (!deleteConfirmDb) return;
    deleteDatabase(deleteConfirmDb.id);
    setDatabases(getAllDatabases());
    if (editingDb?.id === deleteConfirmDb.id) {
      setEditingDb(null);
    }
    setDeleteConfirmDb(null);
  };

  const deptDatabases = databases.filter((d) => d.department === activeDept?.name);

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
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-vault-gold">Teller Two</h2>
            <p className="text-xs text-muted-foreground truncate">Database Engine</p>
          </div>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-border">
          <p className="text-xs text-muted-foreground">Logged in as</p>
          <p className="text-sm font-semibold text-foreground truncate">{user.username}</p>
          {user.institutionName && (
            <p className="text-xs text-vault-gold">{user.institutionName}</p>
          )}
        </div>

        {/* Departments */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {template ? "Departments" : "Personal Vault"}
          </p>
          {departments.map((dept) => (
            <button
              key={dept.name}
              onClick={() => { setActiveDept(dept); setEditingDb(null); }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 flex items-center gap-2 ${
                activeDept?.name === dept.name
                  ? "bg-primary/10 text-vault-gold border border-primary/20"
                  : "text-secondary-foreground hover:bg-secondary"
              }`}
            >
              <span>{dept.icon}</span>
              <span className="truncate">{dept.name}</span>
            </button>
          ))}

          {!template && (
            <div className="px-3 py-4 text-center space-y-2">
              <p className="text-sm text-muted-foreground">Personal vault mode</p>
              <p className="text-xs text-muted-foreground">Create custom databases</p>
              <button
                onClick={() => { setActiveDept(null); setShowCreateModal(true); }}
                className="fluent-btn-primary w-full text-xs py-2"
              >
                + Generate Database
              </button>
            </div>
          )}
        </div>

        {/* Nav buttons */}
        <div className="p-3 border-t border-border space-y-2">
          <button
            onClick={() => onNavigate("teller3")}
            className="fluent-btn-secondary w-full text-xs"
          >
            📊 Analytics (Teller 3)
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
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="h-14 border-b border-border flex items-center justify-between px-6 bg-card/50">
          <h3 className="font-semibold text-foreground">
            {activeDept ? activeDept.icon + " " + activeDept.name : (currentDb ? currentDb.name : "Personal Vault")}
          </h3>
          <div className="flex gap-2 items-center">
            {(activeDept || !template) && (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowFieldModal(true)}
                  disabled={!currentDb}
                  className="fluent-btn-secondary text-xs py-2 disabled:opacity-50"
                >
                  + Add Field
                </button>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="fluent-btn-primary text-xs py-2"
                >
                  + New Database
                </button>
              </div>
            )}
            <button
              onClick={onThemeToggle}
              className="fluent-btn-secondary text-xs py-2 px-3"
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Left: Database Editor */}
          <div className="flex-1 overflow-auto p-6">
            {/* Database Strip */}
            {deptDatabases.length > 0 && (
              <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                {deptDatabases.map((db) => (
                  <div key={db.id} className="flex-shrink-0 relative group">
                    <button
                      onClick={() => setEditingDb(db)}
                      className={`w-full rounded-xl border px-4 py-2 text-xs transition-all ${
                        editingDb?.id === db.id
                          ? "border-primary bg-primary/10 text-vault-gold"
                          : "border-border bg-card text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      <p className="font-semibold">{db.name}</p>
                      <p className="text-[10px] mt-0.5 opacity-70">
                        {new Date(db.createdAt).toLocaleDateString()}
                      </p>
                    </button>
                    <button
                      onClick={() => setDeleteConfirmDb(db)}
                      className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 bg-destructive text-destructive-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs transition-opacity"
                      title="Delete database"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {currentDb ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                {/* Data Table */}
                <div className="rounded-xl border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-secondary/50">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">#</th>
                          {activeFields.map((f, idx) => (
                            <th key={f.name} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground group relative">
                              <div className="flex items-center gap-2">
                                <div>
                                  <div>{f.name}</div>
                                  <div className="text-[10px] text-muted-foreground/60 font-normal">{f.type}</div>
                                </div>
                                <button
                                  onClick={() => handleEditFieldType(idx)}
                                  className="opacity-0 group-hover:opacity-100 text-vault-gold hover:text-primary text-xs transition-opacity px-2"
                                  title="Edit field type"
                                >
                                  ✎
                                </button>
                              </div>
                            </th>
                          ))}
                          <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentDb.records.map((row, i) => (
                          <tr key={i} className="border-t border-border hover:bg-secondary/30 transition-colors">
                            <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                            {activeFields.map((f) => (
                              <td
                                key={f.name}
                                onClick={() => handleEditCell(i, f.name)}
                                className="px-4 py-3 text-foreground cursor-pointer hover:bg-primary/5 transition-colors"
                              >
                                {editingCellRow === i && editingCellField === f.name ? (
                                  <input
                                    autoFocus
                                    type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                                    value={editingCellValue ?? ""}
                                    onChange={(e) =>
                                      setEditingCellValue(
                                        f.type === "number" ? Number(e.target.value) : e.target.value
                                      )
                                    }
                                    onBlur={handleSaveCell}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleSaveCell();
                                      if (e.key === "Escape") {
                                        setEditingCellRow(null);
                                        setEditingCellField(null);
                                      }
                                    }}
                                    className="fluent-input w-full text-xs py-1 px-2"
                                  />
                                ) : (
                                  String(row[f.name] ?? "")
                                )}
                              </td>
                            ))}
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleDeleteRow(i)}
                                className="text-xs text-accent hover:text-accent/80 transition-colors"
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                        {/* New Row Input */}
                        <tr className="border-t border-border bg-secondary/20">
                          <td className="px-4 py-2 text-muted-foreground">+</td>
                          {activeFields.map((f) => (
                            <td key={f.name} className="px-2 py-2">
                              {f.type === "select" ? (
                                <select
                                  className="fluent-input w-full text-xs py-2 px-2"
                                  value={String(newRow[f.name] || "")}
                                  onChange={(e) => setNewRow({ ...newRow, [f.name]: e.target.value })}
                                >
                                  <option value="">Select...</option>
                                  {f.options?.map((o) => (
                                    <option key={o} value={o}>{o}</option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  className="fluent-input w-full text-xs py-2 px-2"
                                  type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                                  placeholder={f.name}
                                  value={String(newRow[f.name] || "")}
                                  onChange={(e) =>
                                    setNewRow({
                                      ...newRow,
                                      [f.name]: f.type === "number" ? Number(e.target.value) : e.target.value,
                                    })
                                  }
                                />
                              )}
                            </td>
                          ))}
                          <td className="px-4 py-2 text-center">
                            <button
                              onClick={handleAddRow}
                              className="text-xs text-vault-gold hover:text-primary transition-colors font-semibold"
                            >
                              Add
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{currentDb.records.length} record(s)</span>
                  <span>•</span>
                  <span>{currentDb.isPublic ? "Public" : "Personal"}</span>
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-4xl mb-3">🗄️</p>
                <p className="text-muted-foreground">
                  {activeDept
                    ? "No database yet. Create one to get started."
                    : "Select a department from the sidebar."}
                </p>
              </div>
            )}
          </div>

          {/* Right: Preview Panel */}
          <div className="w-80 border-l border-border bg-card/30 p-4 overflow-y-auto hidden lg:block">
            <h4 className="text-sm font-semibold text-vault-gold mb-4">Live Preview</h4>
            {currentDb && currentDb.records.length > 0 ? (
              <div className="space-y-3">
                {currentDb.records.slice(-5).map((row, i) => (
                  <div key={i} className="rounded-lg border border-border bg-secondary/30 p-3 space-y-1">
                    {activeFields.map((f) => (
                      <div key={f.name} className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{f.name}</span>
                        <span className="text-foreground font-medium">{String(row[f.name] ?? "—")}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <p className="text-[10px] text-muted-foreground text-center">
                  Showing last {Math.min(5, currentDb.records.length)} records
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Add records to see a live preview here.</p>
            )}
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="teller-card w-full max-w-sm"
          >
            <h3 className="text-lg font-semibold text-foreground mb-4">Create Database</h3>
            <input
              className="fluent-input w-full mb-4"
              placeholder="Database name"
              value={newDbName}
              onChange={(e) => setNewDbName(e.target.value)}
            />
            {activeDept && (
              <p className="text-xs text-muted-foreground mb-4">
                Department: {activeDept?.name}
              </p>
            )}
            <div className="flex gap-3">
              <button onClick={handleCreateDb} className="fluent-btn-primary flex-1 text-sm">
                Create
              </button>
              <button onClick={() => setShowCreateModal(false)} className="fluent-btn-secondary flex-1 text-sm">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Field Modal */}
      {showFieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="teller-card w-full max-w-sm"
          >
            <h3 className="text-lg font-semibold text-foreground mb-4">Add Custom Field</h3>
            <input
              className="fluent-input w-full mb-3"
              placeholder="Field name"
              value={newFieldName}
              onChange={(e) => setNewFieldName(e.target.value)}
            />
            <select
              className="fluent-input w-full mb-3"
              value={newFieldType}
              onChange={(e) => setNewFieldType(e.target.value)}
            >
              <option value="text">Text</option>
              <option value="number">Number</option>
              <option value="date">Date</option>
              <option value="select">Select (Dropdown)</option>
            </select>
            {newFieldType === "select" && (
              <input
                className="fluent-input w-full mb-3"
                placeholder="Options (comma-separated)"
                value={newFieldOptions}
                onChange={(e) => setNewFieldOptions(e.target.value)}
              />
            )}
            <div className="flex gap-3">
              <button onClick={handleAddField} className="fluent-btn-primary flex-1 text-sm">
                Add Field
              </button>
              <button onClick={() => setShowFieldModal(false)} className="fluent-btn-secondary flex-1 text-sm">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Field Type Modal */}
      {editingFieldIndex !== null && currentDb && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="teller-card w-full max-w-sm"
          >
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Edit Field Type: {currentDb.fields[editingFieldIndex]?.name}
            </h3>
            <p className="text-xs text-muted-foreground mb-4">Current type: {editingFieldType}</p>
            <select
              className="fluent-input w-full mb-4"
              value={editingFieldType}
              onChange={(e) => setEditingFieldType(e.target.value)}
            >
              <option value="text">Text</option>
              <option value="number">Number</option>
              <option value="date">Date</option>
              <option value="select">Select (Dropdown)</option>
            </select>
            <div className="flex gap-3">
              <button onClick={handleSaveFieldType} className="fluent-btn-primary flex-1 text-sm">
                Save
              </button>
              <button onClick={() => setEditingFieldIndex(null)} className="fluent-btn-secondary flex-1 text-sm">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Database Confirmation Modal */}
      {deleteConfirmDb && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="teller-card w-full max-w-sm"
          >
            <h3 className="text-lg font-semibold text-foreground mb-2">Delete Database?</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to permanently delete <strong>{deleteConfirmDb.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmDeleteDb}
                className="fluent-btn-primary flex-1 text-sm bg-destructive hover:bg-destructive/90"
              >
                Delete
              </button>
              <button onClick={() => setDeleteConfirmDb(null)} className="fluent-btn-secondary flex-1 text-sm">
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default TellerTwo;
