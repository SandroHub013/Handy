import React from "react";
import { useTranslation } from "react-i18next";
import { useSettings } from "../../hooks/useSettings";
import { Input } from "../ui/Input";
import { SettingContainer } from "../ui/SettingContainer";
import { resolveHistoryLimitCommit } from "./historyLimitCommit";

interface HistoryLimitProps {
  descriptionMode?: "tooltip" | "inline";
  grouped?: boolean;
}

export const HistoryLimit: React.FC<HistoryLimitProps> = ({
  descriptionMode = "inline",
  grouped = false,
}) => {
  const { t } = useTranslation();
  const { getSetting, updateSetting, isUpdating } = useSettings();

  const historyLimit = getSetting("history_limit") ?? 5;

  // The field is edited locally and committed on blur, like BaseUrlField.
  // Committing prunes the history immediately and irreversibly, so the
  // half-typed values an on-change handler would send must not reach it: going
  // from 5 to 10000 passes through 1, which used to delete everything but one
  // entry before the second digit was typed (#1262).
  const [draft, setDraft] = React.useState(String(historyLimit));

  // Sync with changes made elsewhere.
  React.useEffect(() => {
    setDraft(String(historyLimit));
  }, [historyLimit]);

  const commit = () => {
    const limit = resolveHistoryLimitCommit(draft, historyLimit);
    if (limit === null) {
      setDraft(String(historyLimit));
      return;
    }
    updateSetting("history_limit", limit);
  };

  return (
    <SettingContainer
      title={t("settings.debug.historyLimit.title")}
      description={t("settings.debug.historyLimit.description")}
      descriptionMode={descriptionMode}
      grouped={grouped}
      layout="horizontal"
    >
      <div className="flex items-center space-x-2">
        <Input
          type="number"
          min="0"
          max="1000"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          disabled={isUpdating("history_limit")}
          className="w-20"
        />
        <span className="text-sm text-text">
          {t("settings.debug.historyLimit.entries")}
        </span>
      </div>
    </SettingContainer>
  );
};
