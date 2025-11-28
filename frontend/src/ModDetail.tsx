import { useEffect, useState } from "react";
import "./ModDetail.css";
import { GetMod, GetModFiles } from "../wailsjs/go/main/App";
import type { main } from "../wailsjs/go/models";
import InstallModal from "./InstallModal";

interface ModDetailProps {
  modId: number;
  onBack: () => void;
  onInstall: (fileId: number | null) => void;
  onOpenSettings: () => void;
  installedMods: main.InstalledMod[];
  onModInstalled: () => void;
}

function ModDetail({
  modId,
  onBack,
  onInstall,
  onOpenSettings,
  installedMods,
  onModInstalled,
}: ModDetailProps) {
  const [mod, setMod] = useState<main.ModDetail | null>(null);
  const [modFiles, setModFiles] = useState<main.ModFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);

  useEffect(() => {
    async function fetchModDetail() {
      setLoading(true);
      setError(null);

      try {
        const modDetail = await GetMod(modId);
        setMod(modDetail);

        try {
          const files = await GetModFiles(modId);
          setModFiles(files || []);

          if (files && files.length > 0) {
            setSelectedFileId(files[0].fileId);
          }
        } catch (fileErr) {
          console.error("Error fetching mod files:", fileErr);
        }
      } catch (err) {
        console.error("Error fetching mod detail:", err);
        setError(String(err));
      } finally {
        setLoading(false);
      }
    }

    fetchModDetail();
  }, [modId]);

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    return `${diffYears}y ago`;
  };

  const handleInstallClick = () => {
    console.log("Install clicked, modFiles length:", modFiles.length);
    if (modFiles.length > 0) {
      setShowInstallModal(true);
    } else {
      console.log("No files available, calling parent handler");
      onInstall(null);
    }
  };

  const handleInstallWithFile = (fileId: number) => {
    setShowInstallModal(false);
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const parseBBCode = (text: string) => {
    return text
      .replace(/\[b\](.*?)\[\/b\]/g, "<strong>$1</strong>")
      .replace(/\[i\](.*?)\[\/i\]/g, "<em>$1</em>")
      .replace(/\[u\](.*?)\[\/u\]/g, "<u>$1</u>")
      .replace(
        /\[size=(\d+)\](.*?)\[\/size\]/g,
        '<span style="font-size: $1px">$2</span>'
      )
      .replace(
        /\[url=(.*?)\](.*?)\[\/url\]/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$2</a>'
      )
      .replace(
        /\[url\](.*?)\[\/url\]/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
      )
      .replace(/<br \/>/g, "<br>");
  };

  if (loading) {
    return (
      <div className="mod-detail">
        <button className="btn-back" onClick={onBack}>
          ← Back to Mods
        </button>
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading mod details...</p>
        </div>
      </div>
    );
  }

  const isApiKeyError = error?.toLowerCase().includes("api key");
  const isInstalled = installedMods.some(
    (installed) => installed.modId === modId
  );

  if (error || !mod) {
    return (
      <div className="mod-detail">
        <button className="btn-back" onClick={onBack}>
          ← Back to Mods
        </button>
        <div className="error-message-container">
          <div className="error-message">
            <div className="error-icon">❌</div>
            <div className="error-content">
              <strong>Failed to Load Mod Details</strong>
              <p>{error || "Mod not found"}</p>
              {isApiKeyError && (
                <button
                  className="btn btn-primary btn-small"
                  onClick={() => {
                    onBack();
                    onOpenSettings();
                  }}
                  style={{ marginTop: "0.75rem" }}
                >
                  ⚙️ Open Settings
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mod-detail">
      <button className="btn-back" onClick={onBack}>
        ← Back to Mods
      </button>

      {isInstalled && (
        <div className="success-banner">
          <div className="success-icon">✅</div>
          <div className="success-content">
            <strong>Mod Already Installed</strong>
            <p>
              This mod is already installed in your mods folder. You can manage
              it from the Installed Mods section.
            </p>
          </div>
        </div>
      )}

      <div className="detail-header">
        <img src={mod.picture_url} alt={mod.name} className="detail-image" />
        <div className="detail-header-info">
          <h1 className="detail-title">{mod.name}</h1>
          <p className="detail-summary">{mod.summary}</p>

          <div className="detail-meta">
            <div className="meta-item">
              <span className="meta-label">Author:</span>
              <span className="meta-value">{mod.author}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Uploaded by:</span>
              <span className="meta-value">{mod.uploaded_by}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Version:</span>
              <span className="meta-value">{mod.version}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Category ID:</span>
              <span className="meta-value">{mod.category_id}</span>
            </div>
          </div>

          <div className="detail-stats-grid">
            <div className="stat-box">
              <div className="stat-icon">⬇️</div>
              <div className="stat-info">
                <div className="stat-label">Total Downloads</div>
                <div className="stat-number">
                  {formatNumber(mod.mod_downloads)}
                </div>
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <div className="stat-label">Unique Downloads</div>
                <div className="stat-number">
                  {formatNumber(mod.mod_unique_downloads)}
                </div>
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-icon">⭐</div>
              <div className="stat-info">
                <div className="stat-label">Endorsements</div>
                <div className="stat-number">
                  {formatNumber(mod.endorsement_count)}
                </div>
              </div>
            </div>
          </div>

          <div className="detail-dates">
            <div className="date-item">
              <span className="date-icon">📅</span>
              <span>
                Created {formatDate(mod.created_time)} (
                {getTimeAgo(mod.created_time)})
              </span>
            </div>
            <div className="date-item">
              <span className="date-icon">🔄</span>
              <span>
                Updated {formatDate(mod.updated_time)} (
                {getTimeAgo(mod.updated_time)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {modFiles.length > 0 && (
        <div className="detail-version-selector">
          <label htmlFor="version-select" className="version-label">
            📦 Select Version:
          </label>
          <select
            id="version-select"
            className="version-select"
            value={selectedFileId || ""}
            onChange={(e) => setSelectedFileId(Number(e.target.value))}
          >
            {modFiles.map((file) => {
              const sizeInBytes =
                typeof file.sizeInBytes === "string"
                  ? parseInt(file.sizeInBytes)
                  : file.sizeInBytes;
              const sizeInMB = sizeInBytes / 1024 / 1024;
              const displaySize =
                sizeInMB < 0.01
                  ? `${(sizeInBytes / 1024).toFixed(2)} KB`
                  : `${sizeInMB.toFixed(2)} MB`;
              return (
                <option key={file.fileId} value={file.fileId}>
                  {file.version || file.name} ({displaySize})
                </option>
              );
            })}
          </select>
        </div>
      )}

      <div className="detail-description">
        <h2>Description</h2>
        <div
          className="description-content"
          dangerouslySetInnerHTML={{ __html: parseBBCode(mod.description) }}
        />
      </div>

      <div className="detail-footer">
        <button
          className="btn btn-primary"
          onClick={handleInstallClick}
          disabled={isInstalled}
        >
          {isInstalled ? "✅ Already Installed" : "📥 Install Mod"}
        </button>
        <a
          href={mod.uploaded_users_profile_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
        >
          View Uploader Profile
        </a>
        <a
          href={`https://www.nexusmods.com/bloonstd6/mods/${mod.mod_id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
        >
          View on Nexus Mods
        </a>
      </div>

      {showInstallModal && (
        <InstallModal
          modFiles={modFiles}
          modName={mod.name}
          modId={modId}
          onClose={() => setShowInstallModal(false)}
          onInstall={handleInstallWithFile}
          onOpenSettings={onOpenSettings}
          onModInstalled={onModInstalled}
        />
      )}
    </div>
  );
}

export default ModDetail;
