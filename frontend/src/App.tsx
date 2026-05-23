import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import type { WorkEntry, WorkEntryPayload, WorkType } from "./types";
import { WorkEntryTable } from "./components/WorkEntryTable";
import { WorkEntryForm } from "./components/WorkEntryForm";
import { FilterBar } from "./components/FilterBar";

export function App() {
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("desc");

  const [editing, setEditing] = useState<WorkEntry | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadEntries = useCallback(async () => {
    try {
      const data = await api.listEntries({
        from: from || undefined,
        to: to || undefined,
        sort,
      });
      setEntries(data);
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? "Не удалось загрузить записи");
    }
  }, [from, to, sort]);

  useEffect(() => {
    (async () => {
      try {
        const [types] = await Promise.all([api.listWorkTypes()]);
        setWorkTypes(types);
      } catch (e: any) {
        setError(e?.message ?? "Не удалось загрузить виды работ");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const startCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const startEdit = (entry: WorkEntry) => {
    setEditing(entry);
    setShowForm(true);
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: WorkEntryPayload) => {
    if (editing) {
      await api.updateEntry(editing.id, payload);
    } else {
      await api.createEntry(payload);
    }
    setShowForm(false);
    setEditing(null);
    await loadEntries();
  };

  const handleDelete = async (entry: WorkEntry) => {
    const confirmed = window.confirm(
      `Удалить запись от ${new Date(entry.date).toLocaleDateString("ru-RU")} (${entry.workType.name})?`
    );
    if (!confirmed) return;
    try {
      await api.deleteEntry(entry.id);
      await loadEntries();
    } catch (e: any) {
      setError(e?.message ?? "Не удалось удалить запись");
    }
  };

  const resetFilters = () => {
    setFrom("");
    setTo("");
    setSort("desc");
  };

  const totals = useMemo(() => {
    const byUnit = new Map<string, number>();
    for (const entry of entries) {
      const key = entry.workType.unit;
      byUnit.set(key, (byUnit.get(key) ?? 0) + entry.volume);
    }
    return Array.from(byUnit.entries()).map(([unit, total]) => ({ unit, total }));
  }, [entries]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Журнал работ</h1>
        <p className="subtitle">Учёт выполненных работ на строительном объекте</p>
      </header>

      <section className="toolbar">
        <FilterBar
          from={from}
          to={to}
          sort={sort}
          onFromChange={setFrom}
          onToChange={setTo}
          onSortChange={setSort}
          onReset={resetFilters}
        />
        <button onClick={startCreate}>+ Добавить запись</button>
      </section>

      {error && <div className="error banner">{error}</div>}

      {loading ? (
        <div className="empty">Загрузка...</div>
      ) : (
        <>
          <WorkEntryTable entries={entries} onEdit={startEdit} onDelete={handleDelete} />
          {entries.length > 0 && totals.length > 0 && (
            <div className="totals">
              Всего записей: <strong>{entries.length}</strong>. Объём по единицам:{" "}
              {totals
                .map((t) => `${Number.isInteger(t.total) ? t.total : t.total.toFixed(2)} ${t.unit}`)
                .join(", ")}
            </div>
          )}
        </>
      )}

      {showForm && (
        <div className="modal-backdrop" onClick={cancelForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <WorkEntryForm
              workTypes={workTypes}
              initial={editing}
              onSubmit={handleSubmit}
              onCancel={cancelForm}
            />
          </div>
        </div>
      )}
    </div>
  );
}
