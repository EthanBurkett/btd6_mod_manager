export interface Game {
  domainName: string;
  name: string;
}

export interface Uploader {
  memberId: number;
  name: string;
}

export interface Mod {
  adultContent: boolean;
  endorsements: number;
  game: Game;
  modId: number;
  name: string;
  summary: string;
  thumbnailUrl: string;
  thumbnailBlurredUrl: string;
  thumbnailLargeUrl: string;
  thumbnailLargeBlurredUrl: string;
  downloads: number;
  uid: string;
  uploader: Uploader;
  createdAt: string;
  updatedAt: string;
  viewerBlocked: boolean;
  viewerDownloaded: boolean | null;
  viewerEndorsed: boolean | null;
  viewerTracked: boolean;
  viewerUpdateAvailable: boolean | null;
}
