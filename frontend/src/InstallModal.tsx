import { useState, useEffect } from "react";
import type { main } from "../wailsjs/go/models";
import { DownloadMod } from "../wailsjs/go/main/App";
import { EventsOn, EventsOff } from "../wailsjs/runtime/runtime";
import "./InstallModal.css";

interface DownloadProgress {
  bytesDownloaded: number;
  totalBytes: number;
  percentage: number;
  filename: string;
  status: string;
  error?: string;
}

interface InstallModalProps {
  modFiles: main.ModFile[];
  modName: string;
  modId: number;
  onClose: () => void;
  onInstall: (fileId: number) => void;
  onOpenSettings?: () => void;
  onModInstalled?: () => void;
}

function InstallModal({
  modFiles,
  modName,
  modId,
  onClose,
  onInstall,
  onOpenSettings,
  onModInstalled,
}: InstallModalProps) {
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] =
    useState<DownloadProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (modFiles.length > 0) {
      setSelectedFileId(modFiles[modFiles.length - 1].fileId);
    }

    const unsubscribe = EventsOn(
      "download:progress",
      (progress: DownloadProgress) => {
        console.log("Progress event received:", progress);
        setDownloadProgress(progress);

        if (progress.status === "complete") {
          setIsDownloading(false);
          setErrorMessage(null);
          if (onModInstalled) {
            onModInstalled();
          }
          setTimeout(() => {
            onClose();
          }, 1500);
        } else if (progress.status === "error") {
          setIsDownloading(false);
          if (progress.error) {
            setErrorMessage(progress.error);
          }
        }
      }
    );

    return () => {
      EventsOff("download:progress");
    };
  }, [modFiles, onClose]);

  const handleInstall = async () => {
    if (selectedFileId !== null) {
      setIsDownloading(true);
      setDownloadProgress(null);
      setErrorMessage(null);

      const selectedFile = modFiles.find((f) => f.fileId === selectedFileId);
      const filename =
        selectedFile?.uri || `mod_${modId}_file_${selectedFileId}.zip`;
      const version = selectedFile?.version || "unknown";

      try {
        await DownloadMod(modId, selectedFileId, filename, modName, version);
        onInstall(selectedFileId);
      } catch (err) {
        console.error("Download failed:", err);
        setIsDownloading(false);
        const errMsg = String(err);
        setErrorMessage(errMsg);
        setDownloadProgress({
          bytesDownloaded: 0,
          totalBytes: 0,
          percentage: 0,
          filename: filename,
          status: "error",
          error: errMsg,
        });
      }
    }
  };

  const isApiKeyError = errorMessage?.toLowerCase().includes("api key");

  return (
    <div className="install-overlay" onClick={onClose}>
      <div className="install-modal" onClick={(e) => e.stopPropagation()}>
        <div className="install-header">
          <h2>📥 Install Mod</h2>
          <button className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="install-content">
          <p className="install-mod-name">{modName}</p>

          {isDownloading && downloadProgress && (
            <div className="download-progress">
              <div className="progress-header">
                <span className="progress-status">
                  {downloadProgress.status === "downloading" &&
                    "⬇️ Downloading..."}
                  {downloadProgress.status === "extracting" &&
                    "📦 Extracting..."}
                  {downloadProgress.status === "complete" && "✅ Complete!"}
                  {downloadProgress.status === "error" && "❌ Error"}
                </span>
                <span className="progress-percentage">
                  {downloadProgress.percentage.toFixed(1)}%
                </span>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${downloadProgress.percentage}%` }}
                />
              </div>
              <div className="progress-info">
                <span className="progress-size">
                  {(() => {
                    const downloadedMB =
                      downloadProgress.bytesDownloaded / 1024 / 1024;
                    const downloadedDisplay =
                      downloadedMB < 0.01
                        ? `${(downloadProgress.bytesDownloaded / 1024).toFixed(
                            2
                          )} KB`
                        : `${downloadedMB.toFixed(2)} MB`;

                    if (downloadProgress.totalBytes > 0) {
                      const totalMB = downloadProgress.totalBytes / 1024 / 1024;
                      const totalDisplay =
                        totalMB < 0.01
                          ? `${(downloadProgress.totalBytes / 1024).toFixed(
                              2
                            )} KB`
                          : `${totalMB.toFixed(2)} MB`;
                      return `${downloadedDisplay} / ${totalDisplay}`;
                    }
                    return downloadedDisplay;
                  })()}
                </span>
              </div>
            </div>
          )}

          {errorMessage && !isDownloading && (
            <div className="error-message">
              <div className="error-icon">❌</div>
              <div className="error-content">
                <strong>Installation Failed</strong>
                <p>{errorMessage}</p>
                {isApiKeyError && onOpenSettings && (
                  <button
                    className="btn btn-primary btn-small"
                    onClick={() => {
                      onClose();
                      onOpenSettings();
                    }}
                    style={{ marginTop: "0.75rem" }}
                  >
                    ⚙️ Open Settings
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="install-version-selector">
            <label htmlFor="install-version-select" className="install-label">
              Select Version:
            </label>
            <select
              id="install-version-select"
              className="install-select"
              value={selectedFileId || ""}
              onChange={(e) => setSelectedFileId(Number(e.target.value))}
              disabled={isDownloading}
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
                    {file.version || file.name} - {displaySize}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedFileId &&
            modFiles.find((f) => f.fileId === selectedFileId) && (
              <div className="install-file-info">
                <div className="info-row">
                  <span className="info-label">File Name:</span>
                  <span className="info-value">
                    {modFiles.find((f) => f.fileId === selectedFileId)?.uri}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Size:</span>
                  <span className="info-value">
                    {(() => {
                      const file = modFiles.find(
                        (f) => f.fileId === selectedFileId
                      )!;
                      const sizeInBytes =
                        typeof file.sizeInBytes === "string"
                          ? parseInt(file.sizeInBytes)
                          : file.sizeInBytes;
                      const sizeInMB = sizeInBytes / 1024 / 1024;
                      return sizeInMB < 0.01
                        ? `${(sizeInBytes / 1024).toFixed(2)} KB`
                        : `${sizeInMB.toFixed(2)} MB`;
                    })()}
                  </span>
                </div>
                {modFiles.find((f) => f.fileId === selectedFileId)
                  ?.description && (
                  <div className="info-row">
                    <span className="info-label">Description:</span>
                    <span className="info-value">
                      {
                        modFiles.find((f) => f.fileId === selectedFileId)
                          ?.description
                      }
                    </span>
                  </div>
                )}
              </div>
            )}
        </div>

        <div className="install-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isDownloading}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleInstall}
            disabled={selectedFileId === null || isDownloading}
          >
            {isDownloading ? "Installing..." : "Install"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default InstallModal;
