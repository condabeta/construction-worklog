interface Props {
  from: string;
  to: string;
  sort: "asc" | "desc";
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onSortChange: (value: "asc" | "desc") => void;
  onReset: () => void;
}

export function FilterBar({ from, to, sort, onFromChange, onToChange, onSortChange, onReset }: Props) {
  return (
    <div className="filter-bar">
      <label>
        С даты
        <input type="date" value={from} onChange={(e) => onFromChange(e.target.value)} />
      </label>
      <label>
        По дату
        <input type="date" value={to} onChange={(e) => onToChange(e.target.value)} />
      </label>
      <label>
        Сортировка
        <select value={sort} onChange={(e) => onSortChange(e.target.value as "asc" | "desc")}>
          <option value="desc">Сначала новые</option>
          <option value="asc">Сначала старые</option>
        </select>
      </label>
      <button type="button" className="secondary" onClick={onReset}>
        Сбросить
      </button>
    </div>
  );
}
