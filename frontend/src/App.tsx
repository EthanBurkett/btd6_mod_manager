import { useEffect, useState, useRef } from "react";
import "./vars.css";
import "./modern-theme.css";
import "./App.css";
import {
  FetchTrendingMods,
  SearchMods,
  GetInstalledMods,
} from "../wailsjs/go/main/App";
import { EventsOn, EventsOff } from "../wailsjs/runtime/runtime";
import type { main } from "../wailsjs/go/models";
import ModDetail from "./ModDetail";
import Settings from "./Settings";
import InstalledMods from "./InstalledMods";

function App() {
  const [mods, setMods] = useState<main.Mod[]>([]);
  const [installedMods, setInstalledMods] = useState<main.InstalledMod[]>([]);
  const [offset, setOffset] = useState(0);
  const [count, setCount] = useState(12);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("endorsements");
  const [sortDirection, setSortDirection] = useState("DESC");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModId, setSelectedModId] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showInstalledMods, setShowInstalledMods] = useState(false);
  const [showDirectoryWarning, setShowDirectoryWarning] = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadInstalledMods();
  }, []);

  const loadInstalledMods = async () => {
    try {
      const installed = await GetInstalledMods();
      setInstalledMods(installed || []);
    } catch (error) {
      console.error("Error loading installed mods:", error);
      setInstalledMods([]);
    }
  };

  useEffect(() => {
    // Clear any pending debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const delay = searchQuery ? 500 : 0;

    debounceTimerRef.current = window.setTimeout(() => {
      const currentRequestId = ++requestIdRef.current;

      async function fetchMods() {
        setLoading(true);

        try {
          const fetchedMods = searchQuery
            ? await SearchMods(
                searchQuery,
                offset,
                count,
                sortBy,
                sortDirection
              )
            : await FetchTrendingMods(offset, count, sortBy, sortDirection);

          if (currentRequestId === requestIdRef.current) {
            setMods(fetchedMods || []);
          }
        } catch (error) {
          console.error("Error fetching mods:", error);
          if (currentRequestId === requestIdRef.current) {
            setMods([]);
          }
        } finally {
          if (currentRequestId === requestIdRef.current) {
            setLoading(false);
          }
        }
      }

      fetchMods();
    }, delay);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [offset, count, sortBy, sortDirection, searchQuery]);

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

  const isModInstalled = (modId: number) => {
    return installedMods.some((mod) => mod.modId === modId);
  };

  useEffect(() => {
    const unsubscribe = EventsOn("game:closed", () => {
      console.log("Game closed, resetting launch state");
      setIsLaunching(false);
    });

    return () => {
      EventsOff("game:closed");
    };
  }, []);

  const handleLaunchGame = async () => {
    setIsLaunching(true);
    setLaunchError(null);
    try {
      await window.go.main.App.LaunchGame();
    } catch (error) {
      console.error("Error launching game:", error);
      const errorMessage = String(error);
      setLaunchError(errorMessage);
      setIsLaunching(false);
    }
  };

  const handleInstallClick = async (fileId: number | null) => {
    try {
      const btd6Directory = await window.go.main.App.GetBtd6Directory();
      if (!btd6Directory) {
        setShowDirectoryWarning(true);
        setShowSettings(true);
      } else {
        await loadInstalledMods();
        console.log("Installing mod to:", btd6Directory, "File ID:", fileId);
      }
    } catch (error) {
      console.error("Error checking BTD6 directory:", error);
      setShowDirectoryWarning(true);
      setShowSettings(true);
    }
  };

  if (selectedModId !== null) {
    return (
      <>
        <ModDetail
          modId={selectedModId}
          onBack={() => setSelectedModId(null)}
          onInstall={handleInstallClick}
          onOpenSettings={() => setShowSettings(true)}
          installedMods={installedMods}
          onModInstalled={loadInstalledMods}
        />
        {showSettings && (
          <Settings
            onClose={() => {
              setShowSettings(false);
              setShowDirectoryWarning(false);
            }}
            showDirectoryWarning={showDirectoryWarning}
          />
        )}
      </>
    );
  }

  return (
    <div className="app">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">🎯 BTD6</h1>
          <p className="sidebar-subtitle">Mod Manager</p>
        </div>

        <nav className="sidebar-nav">
          <button className="nav-item active">
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Browse Mods</span>
          </button>
          <button
            className="nav-item"
            onClick={() => setShowInstalledMods(true)}
          >
            <span className="nav-icon">📦</span>
            <span className="nav-text">Installed</span>
            <span className="nav-badge">{installedMods.length}</span>
          </button>
          <button className="nav-item" onClick={() => setShowSettings(true)}>
            <span className="nav-icon">⚙️</span>
            <span className="nav-text">Settings</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          {launchError && (
            <div className="launch-error">
              <div className="launch-error-icon">❌</div>
              <p className="launch-error-text">{launchError}</p>
            </div>
          )}
          <button
            className="btn btn-primary launch-game-btn"
            onClick={handleLaunchGame}
            disabled={isLaunching}
          >
            {isLaunching ? (
              <>
                <span className="spinner-small"></span>
                <span>Launching...</span>
              </>
            ) : (
              <>
                <span>🚀</span>
                <span>Launch Game</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Top Bar with Search and Filters */}
        <div className="topbar">
          <div className="topbar-section">
            <h2 className="page-title">Discover Mods</h2>
            <p className="page-description">
              Browse and install the best Bloons TD6 modifications
            </p>
          </div>

          <div className="search-section">
            <div className="search-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Search for mods..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setOffset(0);
                }}
                disabled={loading}
              />
              {searchQuery && (
                <button
                  className="search-clear"
                  onClick={() => {
                    setSearchQuery("");
                    setOffset(0);
                  }}
                  disabled={loading}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters and Controls Bar */}
        <div className="controls-bar">
          <div className="filters-group">
            <div className="filter-item">
              <label className="filter-label">Sort by</label>
              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setOffset(0);
                }}
                disabled={loading}
              >
                <option value="endorsements">⭐ Most Endorsed</option>
                <option value="downloads">⬇️ Most Downloaded</option>
                <option value="name">🔤 Name</option>
                <option value="updatedAt">🕒 Recently Updated</option>
                <option value="createdAt">📅 Newest</option>
              </select>
            </div>

            <div className="filter-item">
              <label className="filter-label">Order</label>
              <select
                className="filter-select"
                value={sortDirection}
                onChange={(e) => {
                  setSortDirection(e.target.value);
                  setOffset(0);
                }}
                disabled={loading}
              >
                <option value="DESC">High to Low</option>
                <option value="ASC">Low to High</option>
              </select>
            </div>

            <div className="filter-item">
              <label className="filter-label">Per Page</label>
              <select
                className="filter-select"
                value={count}
                onChange={(e) => {
                  setCount(Number(e.target.value));
                  setOffset(0);
                }}
                disabled={loading}
              >
                <option value="6">6 Results</option>
                <option value="12">12 Results</option>
                <option value="24">24 Results</option>
                <option value="48">48 Results</option>
              </select>
            </div>
          </div>

          <div className="pagination-controls">
            <button
              className="pagination-btn"
              onClick={() => setOffset(Math.max(0, offset - count))}
              disabled={offset === 0 || loading}
            >
              ← Previous
            </button>
            <span className="pagination-info">
              Page {Math.floor(offset / count) + 1}
            </span>
            <button
              className="pagination-btn"
              onClick={() => setOffset(offset + count)}
              disabled={loading}
            >
              Next →
            </button>
          </div>
        </div>

        {/* Mods Grid */}
        <div className="content-area">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading mods...</p>
            </div>
          ) : (
            <div className="mods-grid">
              {mods.map((mod) => (
                <div key={mod.modId} className="mod-card">
                  {isModInstalled(mod.modId) && (
                    <div className="installed-badge">✅ Installed</div>
                  )}
                  <div className="mod-image-container">
                    <img
                      src={mod.thumbnailUrl}
                      alt={mod.name}
                      className="mod-image"
                      loading="lazy"
                    />
                    <div className="mod-overlay">
                      <button
                        className="btn btn-primary"
                        onClick={() => setSelectedModId(mod.modId)}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                  <div className="mod-content">
                    <h3 className="mod-title">{mod.name}</h3>
                    <p className="mod-summary">{mod.summary}</p>
                    <div className="mod-author">
                      <span className="author-icon">👤</span>
                      <span>{mod.uploader.name}</span>
                    </div>
                    <div className="mod-timestamps">
                      <span className="timestamp">
                        📅 {getTimeAgo(mod.createdAt)}
                      </span>
                      <span className="timestamp">
                        🔄 {getTimeAgo(mod.updatedAt)}
                      </span>
                    </div>
                    <div className="mod-stats">
                      <div className="stat">
                        <span className="stat-icon">⬇️</span>
                        <span className="stat-value">
                          {formatNumber(mod.downloads)}
                        </span>
                      </div>
                      <div className="stat">
                        <span className="stat-icon">⭐</span>
                        <span className="stat-value">
                          {formatNumber(mod.endorsements)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Pagination */}
          {!loading && mods.length > 0 && (
            <div className="bottom-pagination">
              <div className="pagination-controls">
                <button
                  className="pagination-btn"
                  onClick={() => setOffset(Math.max(0, offset - count))}
                  disabled={offset === 0}
                >
                  ← Previous
                </button>
                <span className="pagination-info">
                  Page {Math.floor(offset / count) + 1} • Showing {mods.length}{" "}
                  results
                </span>
                <button
                  className="pagination-btn"
                  onClick={() => setOffset(offset + count)}
                  disabled={mods.length < count}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showSettings && (
        <Settings
          onClose={() => {
            setShowSettings(false);
            setShowDirectoryWarning(false);
          }}
          showDirectoryWarning={showDirectoryWarning}
        />
      )}

      {showInstalledMods && (
        <InstalledMods
          onClose={() => setShowInstalledMods(false)}
          onModUninstalled={loadInstalledMods}
        />
      )}
    </div>
  );
}

export default App;
