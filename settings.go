package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

func (a *App) GetBtd6Directory() (string, error) {
	if a.db == nil {
		return "", fmt.Errorf("database not initialized")
	}
	return a.db.GetSetting("btd6_directory")
}

func (a *App) SetBtd6Directory(path string) error {
	if a.db == nil {
		return fmt.Errorf("database not initialized")
	}
	return a.db.SetSetting("btd6_directory", path)
}

func (a *App) GetNexusApiKey() (string, error) {
	if a.db == nil {
		return "", fmt.Errorf("database not initialized")
	}
	return a.db.GetSetting("nexus_api_key")
}

func (a *App) SetNexusApiKey(apiKey string) error {
	if a.db == nil {
		return fmt.Errorf("database not initialized")
	}
	return a.db.SetSetting("nexus_api_key", apiKey)
}

func (a *App) GetAllSettings() (*Settings, error) {
	if a.db == nil {
		return nil, fmt.Errorf("database not initialized")
	}
	return a.db.GetSettings()
}

func (a *App) SaveAllSettings(settings *Settings) error {
	if a.db == nil {
		return fmt.Errorf("database not initialized")
	}
	return a.db.SaveSettings(settings)
}

func (a *App) OpenFolderDialog(defaultPath string) (string, error) {
	options := runtime.OpenDialogOptions{
		Title:            "Select Mods Folder",
		DefaultDirectory: defaultPath,
	}
	return runtime.OpenDirectoryDialog(a.ctx, options)
}

func (a *App) LaunchGame() error {
	btd6Directory, err := a.GetBtd6Directory()
	if err != nil || btd6Directory == "" {
		return fmt.Errorf("BTD6 directory not configured")
	}

	files, err := os.ReadDir(btd6Directory)
	if err != nil {
		return fmt.Errorf("failed to read BTD6 directory: %w", err)
	}

	var exePath string
	for _, file := range files {
		if !file.IsDir() && strings.HasSuffix(strings.ToLower(file.Name()), ".exe") {
			if strings.Contains(strings.ToLower(file.Name()), "bloons") {
				exePath = filepath.Join(btd6Directory, file.Name())
				break
			}
		}
	}

	if exePath == "" {
		return fmt.Errorf("could not find Bloons TD 6 executable in directory")
	}

	runtime.WindowHide(a.ctx)

	cmd := exec.Command(exePath)
	cmd.Dir = btd6Directory
	err = cmd.Start()
	if err != nil {
		runtime.WindowShow(a.ctx)
		return fmt.Errorf("failed to launch game: %w", err)
	}

	go func() {
		cmd.Wait()
		runtime.WindowShow(a.ctx)
		runtime.EventsEmit(a.ctx, "game:closed")
	}()

	return nil
}
