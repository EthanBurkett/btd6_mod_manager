import { useEffect, useState } from "react";
import "./Settings.css";

declare global {
  interface Window {
    go: {
      main: {
        App: {
          GetBtd6Directory: () => Promise<string>;
          SetBtd6Directory: (path: string) => Promise<void>;
          GetNexusApiKey: () => Promise<string>;
          SetNexusApiKey: (apiKey: string) => Promise<void>;
          OpenFolderDialog: (defaultPath: string) => Promise<string>;
          LaunchGame: () => Promise<void>;
        };
      };
    };
  }
}

interface SettingsProps {
  onClose: () => void;
  showDirectoryWarning?: boolean;
}

function Settings({ onClose, showDirectoryWarning = false }: SettingsProps) {
  const [btd6Directory, setBtd6Directory] = useState("");
  const [nexusApiKey, setNexusApiKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error" | "warning";
    text: string;
  } | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (showDirectoryWarning) {
      showMessage(
        "warning",
        "Please set your BTD6 directory before installing mods!"
      );
    }
  }, [showDirectoryWarning]);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const path = await window.go.main.App.GetBtd6Directory();
      setBtd6Directory(path || "");

      const apiKey = await window.go.main.App.GetNexusApiKey();
      setNexusApiKey(apiKey || "");
    } catch (error) {
      console.error("Error loading settings:", error);
      showMessage("error", "Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleBrowseFolder = async () => {
    try {
      const selected = await window.go.main.App.OpenFolderDialog(
        btd6Directory || ""
      );

      if (selected) {
        setBtd6Directory(selected);
      }
    } catch (error) {
      console.error("Error selecting folder:", error);
      showMessage("error", "Failed to open folder picker");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await window.go.main.App.SetBtd6Directory(btd6Directory);
      await window.go.main.App.SetNexusApiKey(nexusApiKey);
      showMessage("success", "Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      showMessage("error", "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const showMessage = (type: "success" | "error" | "warning", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  if (loading) {
    return (
      <div className="settings-overlay">
        <div className="settings-modal">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h2>⚙️ Settings</h2>
          <button className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {message && (
          <div className={`message message-${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="settings-content">
          <div className="premium-warning">
            <div className="warning-icon">⚠️</div>
            <div className="warning-content">
              <strong>Premium Account Required</strong>
              <p>
                Automated installs will not work unless your Nexus Mods account
                is Premium. Free users can still use the app to browse and
                download mods from the site manually.
              </p>
            </div>
          </div>

          <div className="setting-group">
            <label htmlFor="btd6Directory" className="setting-label">
              Bloons TD 6 Directory
            </label>
            <p className="setting-description">
              Select your Bloons TD 6 game folder (mods will be installed to the
              Mods subdirectory)
            </p>
            <div className="folder-input-group">
              <input
                id="btd6Directory"
                type="text"
                className="folder-input"
                value={btd6Directory}
                onChange={(e) => setBtd6Directory(e.target.value)}
                placeholder="No folder selected"
              />
              <button className="btn btn-browse" onClick={handleBrowseFolder}>
                📁 Browse
              </button>
            </div>
          </div>

          <div className="setting-group">
            <label htmlFor="nexusApiKey" className="setting-label">
              Nexus Mods API Key
            </label>
            <p className="setting-description">
              Required for premium download links. Get your API key from{" "}
              <a
                href="https://www.nexusmods.com/users/myaccount?tab=api"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "var(--color-secondary)",
                  textDecoration: "underline",
                }}
              >
                nexusmods.com/users/myaccount?tab=api
              </a>
            </p>
            <input
              id="nexusApiKey"
              type="password"
              className="folder-input"
              value={nexusApiKey}
              onChange={(e) => setNexusApiKey(e.target.value)}
              placeholder="Enter your Nexus API key"
            />
          </div>
        </div>

        <div className="settings-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
