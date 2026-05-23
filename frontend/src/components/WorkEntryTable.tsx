import type { WorkEntry } from "../types";

interface Props {
  entries: WorkEntry[];
  onEdit: (entry: WorkEntry) => void;
  onDelete: (entry: WorkEntry) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function formatVolume(value: number, unit: string): string {
  const fixed = Number.isInteger(value) ? value.toString() : value.toFixed(2);
  return `${fixed} ${unit}`;
}

export function WorkEntryTable({ entries, onEdit, onDelete }: Props) {
  if (entries.length === 0) {
    return <div className="empty">Записей нет. Добавьте первую запись.</div>;
  }

  return (
    <table className="entries">
      <thead>
        <tr>
          <th>Дата</th>
          <th>Вид работ</th>
          <th>Объём</th>
          <th>Исполнитель</th>
          <th className="actions-col">Действия</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id}>
            <td>{formatDate(entry.date)}</td>
            <td>{entry.workType.name}</td>
            <td>{formatVolume(entry.volume, entry.workType.unit)}</td>
            <td>{entry.executor}</td>
            <td className="actions-col">
              <button className="link" onClick={() => onEdit(entry)}>
                Редактировать
              </button>
              <button className="link danger" onClick={() => onDelete(entry)}>
                Удалить
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
