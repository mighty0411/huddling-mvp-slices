"use client";
// S4. 요일·시간 고르기 + "저장" 버튼
import { useActionState } from "react";
import { saveSettings, type SaveState } from "./actions";
import { WEEKDAYS, WEEKDAY_ORDER } from "./schedule";

export default function SettingsForm({
  weekday,
  shopTime,
}: {
  weekday: number | null;
  shopTime: string | null;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSettings, null);

  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-600">요일</span>
        <select
          name="weekday"
          required
          defaultValue={weekday ?? ""}
          className="rounded border px-3 py-2"
        >
          <option value="" disabled>
            요일 고르기
          </option>
          {WEEKDAY_ORDER.map((d) => (
            <option key={d} value={d}>
              {WEEKDAYS[d]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-600">시간</span>
        <input
          type="time"
          name="shop_time"
          required
          step={60}
          defaultValue={shopTime?.slice(0, 5) ?? ""}
          className="rounded border px-3 py-2"
        />
      </label>
      {state && "error" in state && <p className="text-red-600">{state.error}</p>}
      {state && "ok" in state && <p className="text-green-700">저장했어요</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-3 font-semibold text-white"
      >
        {pending ? "저장하는 중…" : "저장"}
      </button>
    </form>
  );
}
