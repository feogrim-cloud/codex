"use client";

import { useMemo, useState } from "react";

type Vacation = {
  id: string;
  surname: string;
  start: string;
  end: string;
};

type SelectedRange = {
  start: string;
  end: string;
};

const YEAR = 2026;
const MONTH_NAMES = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь"
];
const WEEK_DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const OFFICIAL_HOLIDAYS_2026 = new Set([
  "2026-01-01",
  "2026-01-02",
  "2026-01-03",
  "2026-01-04",
  "2026-01-05",
  "2026-01-06",
  "2026-01-07",
  "2026-01-08",
  "2026-01-09",
  "2026-02-23",
  "2026-03-09",
  "2026-05-01",
  "2026-05-11",
  "2026-06-12",
  "2026-11-04",
  "2026-12-31"
]);

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromIsoDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function getMonthGrid(monthIndex: number): (Date | null)[] {
  const firstDay = new Date(YEAR, monthIndex, 1);
  const shift = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(YEAR, monthIndex + 1, 0).getDate();
  const cells: (Date | null)[] = [];

  for (let i = 0; i < shift; i++) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(YEAR, monthIndex, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

function normalizeRange(start: string, end: string): SelectedRange {
  return start <= end ? { start, end } : { start: end, end: start };
}

function isInRange(date: string, range: SelectedRange | null): boolean {
  if (!range) {
    return false;
  }

  return date >= range.start && date <= range.end;
}

function getDatesInRange(start: string, end: string): string[] {
  const list: string[] = [];
  const { start: s, end: e } = normalizeRange(start, end);
  const current = fromIsoDate(s);
  const edge = fromIsoDate(e);

  while (current <= edge) {
    list.push(toIsoDate(current));
    current.setDate(current.getDate() + 1);
  }

  return list;
}

function createId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function LandingPage() {
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [firstClick, setFirstClick] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState<SelectedRange | null>(null);
  const [surname, setSurname] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  const vacationsByDate = useMemo(() => {
    const map = new Map<string, Vacation[]>();

    vacations.forEach((vacation) => {
      getDatesInRange(vacation.start, vacation.end).forEach((date) => {
        const current = map.get(date) ?? [];
        current.push(vacation);
        map.set(date, current);
      });
    });

    return map;
  }, [vacations]);

  const intersections = useMemo(
    () => Array.from(vacationsByDate.entries()).filter(([, persons]) => persons.length > 1),
    [vacationsByDate]
  );

  const onDayClick = (date: string) => {
    if (!firstClick) {
      setFirstClick(date);
      setSelectedRange({ start: date, end: date });
      return;
    }

    const normalized = normalizeRange(firstClick, date);
    setSelectedRange(normalized);
    setFirstClick(null);
  };

  const resetSelection = () => {
    setFirstClick(null);
    setSelectedRange(null);
    setSurname("");
    setEditId(null);
  };

  const submitVacation = () => {
    if (!selectedRange || !surname.trim()) {
      return;
    }

    const payload: Vacation = {
      id: editId ?? createId(),
      surname: surname.trim(),
      start: selectedRange.start,
      end: selectedRange.end
    };

    if (editId) {
      setVacations((previous) => previous.map((item) => (item.id === editId ? payload : item)));
    } else {
      setVacations((previous) => [...previous, payload]);
    }

    resetSelection();
  };

  const startEdit = (vacation: Vacation) => {
    setEditId(vacation.id);
    setSurname(vacation.surname);
    setSelectedRange({ start: vacation.start, end: vacation.end });
    setFirstClick(null);
  };

  const removeVacation = (id: string) => {
    setVacations((previous) => previous.filter((item) => item.id !== id));
    if (id === editId) {
      resetSelection();
    }
  };

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold">Календарь отпусков на 2026 год (РФ)</h1>
        <p className="max-w-4xl text-sm text-slate-300">
          Выходные отмечены автоматически, праздничные/перенесенные нерабочие дни подсвечены отдельно по
          производственному календарю РФ на 2026 год. Кликните по дате начала, затем по дате окончания,
          укажите фамилию и сохраните отпуск.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MONTH_NAMES.map((monthName, monthIndex) => {
            const days = getMonthGrid(monthIndex);

            return (
              <article key={monthName} className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <h2 className="mb-2 text-base font-semibold">{monthName}</h2>
                <div className="mb-2 grid grid-cols-7 text-center text-xs text-slate-400">
                  {WEEK_DAYS.map((weekday) => (
                    <div key={weekday}>{weekday}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((date, index) => {
                    if (!date) {
                      return <div key={`${monthName}-empty-${index}`} className="h-10 rounded-md" />;
                    }

                    const iso = toIsoDate(date);
                    const dayVacations = vacationsByDate.get(iso) ?? [];
                    const holiday = OFFICIAL_HOLIDAYS_2026.has(iso);
                    const weekend = isWeekend(date);
                    const selected = isInRange(iso, selectedRange);

                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => onDayClick(iso)}
                        className={[
                          "relative h-10 rounded-md border text-xs transition",
                          selected ? "border-blue-400 bg-blue-600/30" : "border-slate-800",
                          holiday ? "bg-rose-600/25 text-rose-200" : weekend ? "bg-slate-800/90 text-slate-300" : "bg-slate-900"
                        ].join(" ")}
                        title={
                          dayVacations.length
                            ? `В отпуске: ${dayVacations.map((item) => item.surname).join(", ")}`
                            : holiday
                              ? "Праздничный/перенесенный выходной"
                              : weekend
                                ? "Выходной"
                                : "Рабочий день"
                        }
                      >
                        {date.getDate()}
                        {dayVacations.length > 0 ? (
                          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] text-black">
                            {dayVacations.length}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        <aside className="space-y-4 rounded-lg border border-slate-800 bg-slate-900/70 p-4">
          <h2 className="text-lg font-semibold">Управление отпуском</h2>
          <p className="text-xs text-slate-400">
            {selectedRange
              ? `Выбрано: ${selectedRange.start} — ${selectedRange.end}`
              : "Диапазон не выбран. Нажмите две даты на календаре."}
          </p>
          <label className="block text-sm">
            Фамилия
            <input
              value={surname}
              onChange={(event) => setSurname(event.target.value)}
              placeholder="Например, Иванов"
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={submitVacation}
              className="rounded bg-blue-600 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!selectedRange || !surname.trim()}
            >
              {editId ? "Сохранить изменения" : "Добавить отпуск"}
            </button>
            <button
              type="button"
              onClick={resetSelection}
              className="rounded border border-slate-700 px-3 py-2 text-sm"
            >
              Очистить
            </button>
          </div>

          <div className="space-y-2 pt-2">
            <h3 className="font-medium">Список отпусков</h3>
            {vacations.length === 0 ? (
              <p className="text-sm text-slate-400">Пока нет записей.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {vacations
                  .slice()
                  .sort((a, b) => a.start.localeCompare(b.start))
                  .map((vacation) => (
                    <li key={vacation.id} className="rounded border border-slate-800 p-2">
                      <div className="font-medium">{vacation.surname}</div>
                      <div className="text-xs text-slate-400">
                        {vacation.start} — {vacation.end}
                      </div>
                      <div className="mt-2 flex gap-2 text-xs">
                        <button type="button" className="rounded bg-slate-700 px-2 py-1" onClick={() => startEdit(vacation)}>
                          Редактировать
                        </button>
                        <button
                          type="button"
                          className="rounded bg-rose-700 px-2 py-1"
                          onClick={() => removeVacation(vacation.id)}
                        >
                          Удалить
                        </button>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-3">
            <h3 className="font-medium">Пересечения отпусков</h3>
            {intersections.length === 0 ? (
              <p className="text-sm text-slate-400">Пока пересечений нет.</p>
            ) : (
              <ul className="max-h-64 space-y-1 overflow-auto text-xs">
                {intersections.map(([date, persons]) => (
                  <li key={date} className="rounded border border-amber-500/50 bg-amber-400/10 px-2 py-1">
                    <strong>{date}</strong>: {persons.map((person) => person.surname).join(", ")}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
