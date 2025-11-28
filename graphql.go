package main

import (
	"fmt"

	"github.com/go-resty/resty/v2"
)

const GRAPHQL_ENDPOINT = "https://api-router.nexusmods.com/graphql"

type GraphQLClient struct {
	apiKey string
}

func NewGraphQLClient(apiKey string) *GraphQLClient {
	return &GraphQLClient{apiKey: apiKey}
}

func (gc *GraphQLClient) executeQuery(query string, variables map[string]interface{}, operationName string, result interface{}) error {
	client := resty.New()

	req := client.R().
		SetHeader("Content-Type", "application/json").
		SetBody(GraphQLRequest{
			Query:         query,
			Variables:     variables,
			OperationName: operationName,
		}).
		SetResult(result)

	if gc.apiKey != "" {
		req.SetHeader("apikey", gc.apiKey)
	}

	resp, err := req.Post(GRAPHQL_ENDPOINT)
	if err != nil {
		return err
	}

	if resp.IsError() {
		errorMsg := fmt.Sprintf("API error: status %d, body: %s", resp.StatusCode(), string(resp.Body()))
		if gc.apiKey == "" {
			errorMsg = "API request failed. Please set your Nexus API key in Settings. " + errorMsg
		}
		return fmt.Errorf("%s", errorMsg)
	}

	return nil
}

func buildModFragment() string {
	return `fragment ModFields on Mod {
		adultContent
		endorsements
		game {
			domainName
			name
		}
		modId
		name
		summary
		thumbnailUrl
		thumbnailBlurredUrl
		thumbnailLargeUrl
		downloads
		createdAt
		updatedAt
		thumbnailLargeBlurredUrl
		uid
		uploader {
			memberId
			name
		}
		viewerBlocked
		viewerDownloaded
		viewerEndorsed
		viewerTracked
		viewerUpdateAvailable
	}`
}

func buildModsQuery(fragmentName string) string {
	return fmt.Sprintf(`
		query %s($filter: ModsFilter!, $offset: Int, $count: Int, $sort: [ModsSort!]) {
			mods(
				filter: $filter
				count: $count
				offset: $offset
				sort: $sort
				viewUserBlockedContent: false
				viewUploaderHidden: false
			) {
				totalCount
				nodes {
					...ModFields
				}
			}
		}
		%s`, fragmentName, buildModFragment())
}

func buildTrendingFilter(offset, count int, sortBy, sortDirection string) map[string]interface{} {
	variables := map[string]interface{}{
		"filter": map[string]interface{}{
			"filter": []map[string]interface{}{
				{
					"adultContent": []map[string]interface{}{
						{"op": "EQUALS", "value": false},
					},
					"op": "OR",
				},
			},
			"gameId": []map[string]interface{}{
				{"op": "EQUALS", "value": "3417"},
			},
			"primaryImage": []map[string]interface{}{
				{"op": "NOT_EQUALS", "value": ""},
			},
			"status": []map[string]interface{}{
				{"op": "EQUALS", "value": "published"},
			},
		},
		"offset": offset,
		"count":  count,
	}

	sortMap := map[string]interface{}{
		sortBy: map[string]interface{}{
			"direction": sortDirection,
		},
	}
	variables["sort"] = []map[string]interface{}{sortMap}

	return variables
}

func buildSearchFilter(searchQuery string, offset, count int, sortBy, sortDirection string) map[string]interface{} {
	variables := map[string]interface{}{
		"filter": map[string]interface{}{
			"adultContent": []map[string]interface{}{
				{"op": "EQUALS", "value": false},
			},
			"gameDomainName": []map[string]interface{}{
				{"op": "EQUALS", "value": "bloonstd6"},
			},
			"name": []map[string]interface{}{
				{"op": "WILDCARD", "value": searchQuery},
			},
			"status": []map[string]interface{}{
				{"op": "EQUALS", "value": "published"},
			},
			"op": "AND",
		},
		"offset": offset,
		"count":  count,
	}

	sortMap := map[string]interface{}{
		sortBy: map[string]interface{}{
			"direction": sortDirection,
		},
	}
	variables["sort"] = []map[string]interface{}{sortMap}

	return variables
}

func buildModFilesQuery() string {
	return `
		query GetModFiles($modId: ID!, $gameId: ID!) {
			modFiles(modId: $modId, gameId: $gameId) {
				fileId
				uid
				name
				version
				description
				sizeInBytes
				uri
				category
				totalDownloads
				uniqueDownloads
				date
				scannedV2
				changelogText
			}
		}`
}
