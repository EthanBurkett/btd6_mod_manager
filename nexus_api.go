package main

import (
	"fmt"

	"github.com/go-resty/resty/v2"
)

const NEXUS_API = "https://api.nexusmods.com/v1/games/bloonstd6"

func (a *App) getApiKey() string {
	if a.db != nil {
		apiKey, _ := a.db.GetSetting("nexus_api_key")
		return apiKey
	}
	return ""
}

func (a *App) FetchTrendingMods(offset int, count int, sortBy string, sortDirection string) ([]Mod, error) {
	gc := NewGraphQLClient(a.getApiKey())
	
	query := buildModsQuery("TrendingMods")
	variables := buildTrendingFilter(offset, count, sortBy, sortDirection)
	
	var result ModsResponse
	err := gc.executeQuery(query, variables, "TrendingMods", &result)
	if err != nil {
		return nil, err
	}

	if result.Data.Mods.Nodes == nil {
		return []Mod{}, nil
	}

	return result.Data.Mods.Nodes, nil
}

func (a *App) SearchMods(searchQuery string, offset int, count int, sortBy string, sortDirection string) ([]Mod, error) {
	gc := NewGraphQLClient(a.getApiKey())
	
	query := buildModsQuery("SearchMods")
	variables := buildSearchFilter(searchQuery, offset, count, sortBy, sortDirection)
	
	var result ModsResponse
	err := gc.executeQuery(query, variables, "SearchMods", &result)
	if err != nil {
		return nil, err
	}

	if result.Data.Mods.Nodes == nil {
		return []Mod{}, nil
	}

	return result.Data.Mods.Nodes, nil
}

func (a *App) GetMod(modID int) (*ModDetail, error) {
	client := resty.New()
	var modDetail ModDetail

	req := client.R().
		SetHeader("Content-Type", "application/json").
		SetResult(&modDetail)

	apiKey := a.getApiKey()
	if apiKey != "" {
		req.SetHeader("apikey", apiKey)
	}

	url := fmt.Sprintf("%s/mods/%d.json", NEXUS_API, modID)
	resp, err := req.Get(url)

	if err != nil {
		return nil, err
	}

	if resp.IsError() {
		errorMsg := fmt.Sprintf("API error: status %d, body: %s", resp.StatusCode(), string(resp.Body()))
		if apiKey == "" {
			errorMsg = "API request failed. Please set your Nexus API key in Settings. " + errorMsg
		}
		return nil, fmt.Errorf("%s", errorMsg)
	}

	return &modDetail, nil
}

func (a *App) GetModFiles(modID int) ([]ModFile, error) {
	gc := NewGraphQLClient(a.getApiKey())
	
	query := buildModFilesQuery()
	variables := map[string]interface{}{
		"modId":  fmt.Sprintf("%d", modID),
		"gameId": "3417",
	}

	var result ModFilesResponse
	err := gc.executeQuery(query, variables, "GetModFiles", &result)
	if err != nil {
		return nil, err
	}

	if result.Data.ModFiles == nil {
		return []ModFile{}, nil
	}

	return result.Data.ModFiles, nil
}

func (a *App) GetDownloadLinks(modID int, fileID int) ([]DownloadLink, error) {
	client := resty.New()
	var links []DownloadLink

	req := client.R().
		SetHeader("Content-Type", "application/json").
		SetResult(&links)

	apiKey := a.getApiKey()
	if apiKey != "" {
		req.SetHeader("apikey", apiKey)
	}

	url := fmt.Sprintf("%s/mods/%d/files/%d/download_link.json", NEXUS_API, modID, fileID)
	resp, err := req.Get(url)

	if err != nil {
		return nil, err
	}

	if resp.IsError() {
		if resp.StatusCode() == 403 {
			return nil, fmt.Errorf("You don't have permission to get download links from the API without visiting nexusmods.com - this is for premium users only. Please set your Nexus API key in Settings.")
		}
		errorMsg := fmt.Sprintf("API error: status %d, body: %s", resp.StatusCode(), string(resp.Body()))
		if apiKey == "" {
			errorMsg = "API request failed. Please set your Nexus API key in Settings. " + errorMsg
		}
		return nil, fmt.Errorf("%s", errorMsg)
	}

	return links, nil
}
