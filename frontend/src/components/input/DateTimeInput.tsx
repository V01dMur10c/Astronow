import { useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../api/client";
import { useChartStore } from "../../stores/chartStore";

/** 时间输入：原生 datetime-local 控件 + 文本解析 + 此刻按钮。 */
export function DateTimeInput() {
  const { t } = useTranslation();
  const { input, setInput, useNow } = useChartStore();
  const [text, setText] = useState("");
  const [parseErr, setParseErr] = useState(false);

  const localValue = `${input.year.toString().padStart(4, "0")}-${String(input.month).padStart(2, "0")}-${String(input.day).padStart(2, "0")}T${String(input.hour).padStart(2, "0")}:${String(input.minute).padStart(2, "0")}`;

  const onPicker = (v: string) => {
    const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (m) {
      setInput({ year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5], second: 0 });
    }
  };

  const onParseText = async () => {
    if (!text.trim()) return;
    const r = await api.parseDatetime(text);
    if (r.ok) {
      setParseErr(false);
      setInput({ year: r.year, month: r.month, day: r.day, hour: r.hour, minute: r.minute, second: r.second });
    } else {
      setParseErr(true);
    }
  };

  return (
    <div className="col" data-tour-id="input-datetime">
      <div className="field">
        <label>{t("input.datetime")}</label>
        <div className="row">
          <input
            type="datetime-local"
            value={localValue}
            onChange={(e) => onPicker(e.target.value)}
            data-tour-id="input-datetime-picker"
          />
          <button className="ghost" onClick={useNow} data-tour-id="input-datetime-now">
            {t("chart.now")}
          </button>
        </div>
      </div>
      <div className="row">
        <input
          style={{ flex: 1 }}
          placeholder={t("input.datetimeText")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={onParseText}
          onKeyDown={(e) => e.key === "Enter" && onParseText()}
        />
      </div>
      {parseErr && <div className="error-box">{t("input.parseError")}</div>}
    </div>
  );
}
