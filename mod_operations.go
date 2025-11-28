package main

import (
	"archive/zip"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

func (a *App) GetInstalledMods() ([]InstalledMod, error) {
	if a.db == nil {
		return nil, fmt.Errorf("database not initialized")
	}
	return a.db.GetInstalledMods()
}

func (a *App) RemoveInstalledMod(modID int, deleteDlls bool) error {
	if a.db == nil {
		return fmt.Errorf("database not initialized")
	}

	if deleteDlls {
		mods, err := a.db.GetInstalledMods()
		if err == nil {
			btd6Directory, _ := a.GetBtd6Directory()
			for _, mod := range mods {
				if mod.ModID == modID && btd6Directory != "" {
					modsFolderPath := filepath.Join(btd6Directory, "Mods")
					for _, dll := range mod.DllFiles {
						dllPath := filepath.Join(modsFolderPath, dll)
						os.Remove(dllPath)
					}
					break
				}
			}
		}
	}

	return a.db.RemoveInstalledMod(modID)
}

func (a *App) DownloadMod(modID int, fileID int, filename string, modName string, version string) error {
	btd6Directory, err := a.GetBtd6Directory()
	if err != nil || btd6Directory == "" {
		return fmt.Errorf("BTD6 directory not configured")
	}

	modsFolderPath := filepath.Join(btd6Directory, "Mods")
	err = os.MkdirAll(modsFolderPath, 0755)
	if err != nil {
		return fmt.Errorf("failed to create Mods directory: %w", err)
	}

	links, err := a.GetDownloadLinks(modID, fileID)
	if err != nil {
		return fmt.Errorf("failed to get download links: %w", err)
	}

	if len(links) == 0 {
		return fmt.Errorf("no download links available")
	}

	downloadURL := links[0].URI

	filename = strings.TrimSpace(filename)
	if filename == "" {
		filename = fmt.Sprintf("mod_%d_file_%d.zip", modID, fileID)
	}
	filePath := filepath.Join(modsFolderPath, filename)

	client := &http.Client{}
	req, err := http.NewRequest("GET", downloadURL, nil)
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}

	if a.db != nil {
		if apiKey, _ := a.db.GetSetting("nexus_api_key"); apiKey != "" {
			req.Header.Set("apikey", apiKey)
		}
	}

	resp, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("failed to download: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("download failed with status: %d", resp.StatusCode)
	}

	outFile, err := os.Create(filePath)
	if err != nil {
		return fmt.Errorf("failed to create file: %w", err)
	}
	defer outFile.Close()

	totalBytes := resp.ContentLength
	var bytesDownloaded int64 = 0
	buffer := make([]byte, 32*1024)

	for {
		n, err := resp.Body.Read(buffer)
		if n > 0 {
			_, writeErr := outFile.Write(buffer[:n])
			if writeErr != nil {
				return fmt.Errorf("failed to write to file: %w", writeErr)
			}

			bytesDownloaded += int64(n)

			var percentage float64
			if totalBytes > 0 {
				percentage = float64(bytesDownloaded) / float64(totalBytes) * 100
			}

			progress := DownloadProgress{
				BytesDownloaded: bytesDownloaded,
				TotalBytes:      totalBytes,
				Percentage:      percentage,
				Filename:        filename,
				Status:          "downloading",
			}
			runtime.EventsEmit(a.ctx, "download:progress", progress)
		}

		if err == io.EOF {
			break
		}
		if err != nil {
			errorProgress := DownloadProgress{
				BytesDownloaded: bytesDownloaded,
				TotalBytes:      totalBytes,
				Percentage:      0,
				Filename:        filename,
				Status:          "error",
				Error:           err.Error(),
			}
			runtime.EventsEmit(a.ctx, "download:progress", errorProgress)
			return fmt.Errorf("download interrupted: %w", err)
		}
	}

	downloadComplete := DownloadProgress{
		BytesDownloaded: bytesDownloaded,
		TotalBytes:      totalBytes,
		Percentage:      100,
		Filename:        filename,
		Status:          "downloading",
	}
	runtime.EventsEmit(a.ctx, "download:progress", downloadComplete)

	outFile.Close()

	if strings.HasSuffix(strings.ToLower(filename), ".zip") {
		extractProgress := DownloadProgress{
			BytesDownloaded: bytesDownloaded,
			TotalBytes:      totalBytes,
			Percentage:      100,
			Filename:        filename,
			Status:          "extracting",
		}
		runtime.EventsEmit(a.ctx, "download:progress", extractProgress)

		extractedFiles, err := extractZip(filePath, modsFolderPath)
		if err != nil {
			errorProgress := DownloadProgress{
				BytesDownloaded: bytesDownloaded,
				TotalBytes:      totalBytes,
				Percentage:      100,
				Filename:        filename,
				Status:          "error",
				Error:           fmt.Sprintf("Failed to extract zip: %v", err),
			}
			runtime.EventsEmit(a.ctx, "download:progress", errorProgress)
			return fmt.Errorf("failed to extract zip: %w", err)
		}

		if a.db != nil && len(extractedFiles) > 0 {
			installedMod := &InstalledMod{
				ModID:       modID,
				ModName:     modName,
				FileID:      fileID,
				Version:     version,
				DllFiles:    extractedFiles,
				InstalledAt: time.Now().Format(time.RFC3339),
			}
			err = a.db.AddInstalledMod(installedMod)
			if err != nil {
				fmt.Printf("Warning: Failed to save installed mod to database: %v\n", err)
			}
		}

		var deleteErr error
		for i := 0; i < 3; i++ {
			deleteErr = os.Remove(filePath)
			if deleteErr == nil {
				break
			}
			time.Sleep(100 * time.Millisecond)
		}
		if deleteErr != nil {
			fmt.Printf("Warning: Failed to delete zip file %s after retries: %v\n", filePath, deleteErr)
		}
	}

	completeProgress := DownloadProgress{
		BytesDownloaded: bytesDownloaded,
		TotalBytes:      totalBytes,
		Percentage:      100,
		Filename:        filename,
		Status:          "complete",
	}
	runtime.EventsEmit(a.ctx, "download:progress", completeProgress)

	return nil
}

func extractZip(zipPath string, destPath string) ([]string, error) {
	r, err := zip.OpenReader(zipPath)
	if err != nil {
		return nil, err
	}

	var extractedFiles []string

	for _, f := range r.File {
		if strings.Contains(f.Name, "__MACOSX") || strings.Contains(f.Name, "_MACOSX") {
			continue
		}

		if !strings.HasSuffix(strings.ToLower(f.Name), ".dll") {
			continue
		}

		filename := filepath.Base(f.Name)
		fPath := filepath.Join(destPath, filename)

		outFile, err := os.OpenFile(fPath, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, f.Mode())
		if err != nil {
			r.Close()
			return nil, err
		}

		rc, err := f.Open()
		if err != nil {
			outFile.Close()
			r.Close()
			return nil, err
		}

		_, err = io.Copy(outFile, rc)

		outFile.Close()
		rc.Close()

		if err != nil {
			r.Close()
			return nil, err
		}

		extractedFiles = append(extractedFiles, filename)
	}

	r.Close()

	return extractedFiles, nil
}
