import { schedulingField, schedulingPanel } from "./scheduling-styles";

export function HospitalDateForm({ path, date }: { path: string; date: string }) {
  return (
    <form action={path} className={schedulingPanel}>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">Date
          <input type="date" name="date" defaultValue={date} required className={schedulingField} />
        </label>
        <button className="min-h-10 rounded-md bg-[#142375] px-4 text-sm font-semibold text-white">Show day</button>
      </div>
    </form>
  );
}
