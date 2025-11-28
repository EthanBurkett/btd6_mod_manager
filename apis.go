package main

type GraphQLRequest struct {
	Query         string                 `json:"query"`
	Variables     map[string]interface{} `json:"variables"`
	OperationName string                 `json:"operationName,omitempty"`
}

type ModsResponse struct {
	Data struct {
		Mods struct {
			TotalCount int   `json:"totalCount"`
			Nodes      []Mod `json:"nodes"`
		} `json:"mods"`
	} `json:"data"`
}

type Game struct {
	DomainName string `json:"domainName"`
	Name       string `json:"name"`
}

type Uploader struct {
	MemberID int    `json:"memberId"`
	Name     string `json:"name"`
}

type Mod struct {
	AdultContent             bool        `json:"adultContent"`
	Endorsements             int         `json:"endorsements"`
	Game                     Game        `json:"game"`
	ModID                    int         `json:"modId"`
	Name                     string      `json:"name"`
	Summary                  string      `json:"summary"`
	ThumbnailURL             string      `json:"thumbnailUrl"`
	ThumbnailBlurredURL      string      `json:"thumbnailBlurredUrl"`
	ThumbnailLargeURL        string      `json:"thumbnailLargeUrl"`
	ThumbnailLargeBlurredURL string      `json:"thumbnailLargeBlurredUrl"`
	Downloads                int         `json:"downloads"`
	UID                      string      `json:"uid"`
	Uploader                 Uploader    `json:"uploader"`
	CreatedAt                string      `json:"createdAt"`
	UpdatedAt                string      `json:"updatedAt"`
	ViewerBlocked            *bool       `json:"viewerBlocked"`
	ViewerDownloaded         interface{} `json:"viewerDownloaded,omitempty"`
	ViewerEndorsed           interface{} `json:"viewerEndorsed,omitempty"`
	ViewerTracked            *bool       `json:"viewerTracked"`
	ViewerUpdateAvailable    interface{} `json:"viewerUpdateAvailable,omitempty"`
}

// ModDetail represents a single mod from the REST API
type ModDetail struct {
	Name                    string      `json:"name"`
	Summary                 string      `json:"summary"`
	Description             string      `json:"description"`
	PictureURL              string      `json:"picture_url"`
	ModDownloads            int         `json:"mod_downloads"`
	ModUniqueDownloads      int         `json:"mod_unique_downloads"`
	UID                     int64       `json:"uid"`
	ModID                   int         `json:"mod_id"`
	GameID                  int         `json:"game_id"`
	AllowRating             bool        `json:"allow_rating"`
	DomainName              string      `json:"domain_name"`
	CategoryID              int         `json:"category_id"`
	Version                 string      `json:"version"`
	EndorsementCount        int         `json:"endorsement_count"`
	CreatedTimestamp        int64       `json:"created_timestamp"`
	CreatedTime             string      `json:"created_time"`
	UpdatedTimestamp        int64       `json:"updated_timestamp"`
	UpdatedTime             string      `json:"updated_time"`
	Author                  string      `json:"author"`
	UploadedBy              string      `json:"uploaded_by"`
	UploadedUsersProfileURL string      `json:"uploaded_users_profile_url"`
	ContainsAdultContent    bool        `json:"contains_adult_content"`
	Status                  string      `json:"status"`
	Available               bool        `json:"available"`
	User                    UserDetail  `json:"user"`
	Endorsement             Endorsement `json:"endorsement"`
}

type UserDetail struct {
	MemberID      int    `json:"member_id"`
	MemberGroupID int    `json:"member_group_id"`
	Name          string `json:"name"`
}

type Endorsement struct {
	EndorseStatus string      `json:"endorse_status"`
	Timestamp     interface{} `json:"timestamp"`
	Version       interface{} `json:"version"`
}

type ModFile struct {
	FileID          int         `json:"fileId"`
	UID             string      `json:"uid"`
	Name            string      `json:"name"`
	Version         string      `json:"version"`
	Description     string      `json:"description"`
	SizeInBytes     interface{} `json:"sizeInBytes"` // Can be string or null
	URI             string      `json:"uri"`
	Category        string      `json:"category"`
	TotalDownloads  int         `json:"totalDownloads"`
	UniqueDownloads int         `json:"uniqueDownloads"`
	Date            int         `json:"date"`
	ScannedV2       string      `json:"scannedV2"`
	ChangelogText   []string    `json:"changelogText"`
}

type ModFilesResponse struct {
	Data struct {
		ModFiles []ModFile `json:"modFiles"`
	} `json:"data"`
}

type DownloadLink struct {
	Name      string `json:"name"`
	ShortName string `json:"short_name"`
	URI       string `json:"URI"`
}

type DownloadProgress struct {
	BytesDownloaded int64   `json:"bytesDownloaded"`
	TotalBytes      int64   `json:"totalBytes"`
	Percentage      float64 `json:"percentage"`
	Filename        string  `json:"filename"`
	Status          string  `json:"status"` // "downloading", "extracting", "complete", "error"
	Error           string  `json:"error,omitempty"`
}

type InstalledMod struct {
	ModID       int      `json:"modId"`
	ModName     string   `json:"modName"`
	FileID      int      `json:"fileId"`
	Version     string   `json:"version"`
	DllFiles    []string `json:"dllFiles"`
	InstalledAt string   `json:"installedAt"`
}