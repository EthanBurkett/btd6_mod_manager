package main

import (
	"database/sql"
	"os"
	"path/filepath"

	_ "modernc.org/sqlite"
)

type Database struct {
	db *sql.DB
}

type Settings struct {
	Btd6Directory string
	NexusApiKey   string
}

func InitDatabase() (*Database, error) {
	homeDir, err := os.UserHomeDir()
	if err != nil {
		return nil, err
	}

	appDataDir := filepath.Join(homeDir, ".btd6_mod_manager")
	if err := os.MkdirAll(appDataDir, 0755); err != nil {
		return nil, err
	}

	dbPath := filepath.Join(appDataDir, "settings.db")
	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, err
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS settings (
			key TEXT PRIMARY KEY,
			value TEXT NOT NULL
		)
	`)
	if err != nil {
		db.Close()
		return nil, err
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS installed_mods (
			mod_id INTEGER PRIMARY KEY,
			mod_name TEXT NOT NULL,
			file_id INTEGER NOT NULL,
			version TEXT NOT NULL,
			dll_files TEXT NOT NULL,
			installed_at TEXT NOT NULL
		)
	`)
	if err != nil {
		db.Close()
		return nil, err
	}

	return &Database{db: db}, nil
}

func (d *Database) Close() error {
	return d.db.Close()
}

func (d *Database) GetSetting(key string) (string, error) {
	var value string
	err := d.db.QueryRow("SELECT value FROM settings WHERE key = ?", key).Scan(&value)
	if err == sql.ErrNoRows {
		return "", nil
	}
	return value, err
}

func (d *Database) SetSetting(key string, value string) error {
	_, err := d.db.Exec(`
		INSERT INTO settings (key, value) 
		VALUES (?, ?) 
		ON CONFLICT(key) DO UPDATE SET value = excluded.value
	`, key, value)
	return err
}

func (d *Database) GetSettings() (*Settings, error) {
	btd6Directory, err := d.GetSetting("btd6_directory")
	if err != nil {
		return nil, err
	}

	nexusApiKey, err := d.GetSetting("nexus_api_key")
	if err != nil {
		return nil, err
	}

	return &Settings{
		Btd6Directory: btd6Directory,
		NexusApiKey:    nexusApiKey,
	}, nil
}

func (d *Database) SaveSettings(settings *Settings) error {
	err := d.SetSetting("btd6_directory", settings.Btd6Directory)
	if err != nil {
		return err
	}
	return d.SetSetting("nexus_api_key", settings.NexusApiKey)
}

func (d *Database) AddInstalledMod(mod *InstalledMod) error {
	dllFilesJSON := "[]"
	if len(mod.DllFiles) > 0 {
		dllFilesJSON = "["
		for i, dll := range mod.DllFiles {
			if i > 0 {
				dllFilesJSON += ","
			}
			dllFilesJSON += `"` + dll + `"`
		}
		dllFilesJSON += "]"
	}

	_, err := d.db.Exec(`
		INSERT INTO installed_mods (mod_id, mod_name, file_id, version, dll_files, installed_at)
		VALUES (?, ?, ?, ?, ?, ?)
		ON CONFLICT(mod_id) DO UPDATE SET 
			mod_name = excluded.mod_name,
			file_id = excluded.file_id,
			version = excluded.version,
			dll_files = excluded.dll_files,
			installed_at = excluded.installed_at
	`, mod.ModID, mod.ModName, mod.FileID, mod.Version, dllFilesJSON, mod.InstalledAt)
	return err
}

func (d *Database) GetInstalledMods() ([]InstalledMod, error) {
	rows, err := d.db.Query(`
		SELECT mod_id, mod_name, file_id, version, dll_files, installed_at
		FROM installed_mods
		ORDER BY installed_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var mods []InstalledMod
	for rows.Next() {
		var mod InstalledMod
		var dllFilesJSON string
		err := rows.Scan(&mod.ModID, &mod.ModName, &mod.FileID, &mod.Version, &dllFilesJSON, &mod.InstalledAt)
		if err != nil {
			return nil, err
		}

		mod.DllFiles = parseDllFilesJSON(dllFilesJSON)
		mods = append(mods, mod)
	}

	return mods, nil
}

func (d *Database) RemoveInstalledMod(modID int) error {
	_, err := d.db.Exec("DELETE FROM installed_mods WHERE mod_id = ?", modID)
	return err
}

func parseDllFilesJSON(json string) []string {
	if json == "[]" || json == "" {
		return []string{}
	}

	var files []string
	var current string
	inQuote := false

	for _, ch := range json {
		if ch == '"' {
			if inQuote && current != "" {
				files = append(files, current)
				current = ""
			}
			inQuote = !inQuote
		} else if inQuote {
			current += string(ch)
		}
	}

	return files
}
