import { useState, useEffect } from "react";
import "./InstalledMods.css";
import { GetInstalledMods, RemoveInstalledMod } from "../wailsjs/go/main/App";
import type { main } from "../wailsjs/go/models";

interface InstalledModsProps {
  onClose: () => void;
  onModUninstalled: () => void;
}

function InstalledMods({ onClose, onModUninstalled }: InstalledModsProps) {
  const [installedMods, setInstalledMods] = useState<main.InstalledMod[]>([]);
  const [loading, setLoading] = useState(true);
  const [uninstallingId, setUninstallingId] = useState<number | null>(null);

  useEffect(() => {
    loadInstalledMods();
  }, []);

  const loadInstalledMods = async () => {
    setLoading(true);
    try {
      const mods = await GetInstalledMods();
      setInstalledMods(mods || []);
    } catch (error) {
      console.error("Error loading installed mods:", error);
      setInstalledMods([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUninstall = async (modId: number) => {
    if (
      !confirm(
        "Are you sure you want to uninstall this mod? This will delete the DLL files."
      )
    ) {
      return;
    }

    setUninstallingId(modId);
    try {
      await RemoveInstalledMod(modId, true);
      await loadInstalledMods();
      onModUninstalled();
    } catch (error) {
      console.error("Error uninstalling mod:", error);
      alert("Failed to uninstall mod: " + error);
    } finally {
      setUninstallingId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="installed-overlay" onClick={onClose}>
      <div className="installed-modal" onClick={(e) => e.stopPropagation()}>
        <div className="installed-header">
          <h2>📦 Installed Mods</h2>
          <button className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="installed-content">
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading installed mods...</p>
            </div>
          ) : installedMods.length === 0 ? (
            <div className="empty-state">
              <p className="empty-icon">📭</p>
              <p className="empty-text">No mods installed yet</p>
              <p className="empty-subtext">
                Install mods from the browser to see them here
              </p>
            </div>
          ) : (
            <div className="installed-list">
              {installedMods.map((mod) => (
                <div key={mod.modId} className="installed-mod-card">
                  <div className="installed-mod-info">
                    <h3 className="installed-mod-name">{mod.modName}</h3>
                    <p className="installed-mod-version">
                      Version: {mod.version}
                    </p>
                    <p className="installed-mod-date">
                      Installed: {formatDate(mod.installedAt)}
                    </p>
                    <div className="installed-mod-files">
                      <span className="files-label">DLL Files:</span>
                      <ul className="files-list">
                        {mod.dllFiles.map((file, idx) => (
                          <li key={idx} className="file-item">
                            {file}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="installed-mod-actions">
                    <button
                      className="btn btn-danger"
                      onClick={() => handleUninstall(mod.modId)}
                      disabled={uninstallingId === mod.modId}
                    >
                      {uninstallingId === mod.modId
                        ? "Uninstalling..."
                        : "🗑️ Uninstall"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="installed-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default InstalledMods;
