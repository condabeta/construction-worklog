import { useEffect, useState, type FormEvent } from "react";
import type { WorkEntry, WorkEntryPayload, WorkType } from "../types";

interface Props {
  workTypes: WorkType[];
  initial?: WorkEntry | null;
  onSubmit: (payload: WorkEntryPayload) => Promise<void>;
  onCancel?: () => void;
}

interface Errors {
  date?: string;
  workTypeId?: string;
  volume?: string;
  executor?: string;
}

function isoDateInput(value: string): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export function WorkEntryForm({ workTypes, initial, onSubmit, onCancel }: Props) {
  const [date, setDate] = useState("");
  const [workTypeId, setWorkTypeId] = useState<number | "">("");
  const [volume, setVolume] = useState("");
  const [executor, setExecutor] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (initial) {
      setDate(isoDateInput(initial.date));
      setWorkTypeId(initial.workTypeId);
      setVolume(String(initial.volume));
      setExecutor(initial.executor);
    } else {
      setDate(new Date().toISOString().slice(0, 10));
      setWorkTypeId("");
      setVolume("");
      setExecutor("");
    }
    setErrors({});
    setSubmitError(null);
  }, [initial]);

  const selectedType = typeof workTypeId === "number"
    ? workTypes.find((t) => t.id === workTypeId)
    : undefined;

  function validate(): Errors {
    const next: Errors = {};
    if (!date) next.date = "Укажите дату";
    if (workTypeId === "" || Number(workTypeId) <= 0) next.workTypeId = "Выберите вид работ";
    const v = Number(volume);
    if (!volume || !Number.isFinite(v) || v <= 0) next.volume = "Объём должен быть больше нуля";
    if (!executor.trim()) next.executor = "Укажите ФИО исполнителя";
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({
        date,
        workTypeId: Number(workTypeId),
        volume: Number(volume),
        executor: executor.trim(),
      });
    } catch (err: any) {
      setSubmitError(err?.message ?? "Ошибка сохранения");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>{initial ? "Редактирование записи" : "Новая запись"}</h2>

      <div className="form-row">
        <label>
          Дата выполнения <span className="required">*</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!errors.date}
          />
          {errors.date && <span className="error">{errors.date}</span>}
        </label>
      </div>

      <div className="form-row">
        <label>
          Вид работ <span className="required">*</span>
          <select
            value={workTypeId}
            onChange={(e) => setWorkTypeId(e.target.value ? Number(e.target.value) : "")}
            aria-invalid={!!errors.workTypeId}
          >
            <option value="">— выберите —</option>
            {workTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.unit})
              </option>
            ))}
          </select>
          {errors.workTypeId && <span className="error">{errors.workTypeId}</span>}
        </label>
      </div>

      <div className="form-row">
        <label>
          Объём{selectedType ? `, ${selectedType.unit}` : ""} <span className="required">*</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            aria-invalid={!!errors.volume}
          />
          {errors.volume && <span className="error">{errors.volume}</span>}
        </label>
      </div>

      <div className="form-row">
        <label>
          ФИО исполнителя <span className="required">*</span>
          <input
            type="text"
            value={executor}
            onChange={(e) => setExecutor(e.target.value)}
            placeholder="Иванов И.И."
            aria-invalid={!!errors.executor}
          />
          {errors.executor && <span className="error">{errors.executor}</span>}
        </label>
      </div>

      {submitError && <div className="error banner">{submitError}</div>}

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Сохранение..." : initial ? "Сохранить" : "Добавить"}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
