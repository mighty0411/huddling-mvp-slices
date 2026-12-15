"use client";
// S4. 요일·시간 고르기 + "저장" 버튼
import { useActionState } from "react";
import { saveSettings, type SaveState } from "./actions";
import { WEEKDAYS, WEEKDAY_ORDER } from "./schedule";

export default function SettingsForm({
  weekday,
  shopTime,
  primary = true,
}: {
  weekday: number | null;
  shopTime: string | null;
  primary?: boolean;
}) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSettings, null);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="field-label">
        <span>요일</span>
        <select
          name="weekday"
          required
          defaultValue={weekday ?? ""}
          className="field"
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
      <label className="field-label">
        <span>시간</span>
        <input
          type="time"
          name="shop_time"
          required
          step={60}
          defaultValue={shopTime?.slice(0, 5) ?? ""}
          className="field"
        />
      </label>
      {state && "error" in state && <p className="msg-error">{state.error}</p>}
      {state && "ok" in state && <p className="msg-success">저장했어요</p>}
      <button
        type="submit"
        disabled={pending}
        className={primary ? "btn-primary" : "btn-secondary"}
      >
        {pending ? "저장하는 중…" : "저장"}
      </button>
    </form>
  );
}
