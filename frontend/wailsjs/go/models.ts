export namespace main {
	
	export class DownloadLink {
	    name: string;
	    short_name: string;
	    URI: string;
	
	    static createFrom(source: any = {}) {
	        return new DownloadLink(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.short_name = source["short_name"];
	        this.URI = source["URI"];
	    }
	}
	export class Endorsement {
	    endorse_status: string;
	    timestamp: any;
	    version: any;
	
	    static createFrom(source: any = {}) {
	        return new Endorsement(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.endorse_status = source["endorse_status"];
	        this.timestamp = source["timestamp"];
	        this.version = source["version"];
	    }
	}
	export class Game {
	    domainName: string;
	    name: string;
	
	    static createFrom(source: any = {}) {
	        return new Game(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.domainName = source["domainName"];
	        this.name = source["name"];
	    }
	}
	export class InstalledMod {
	    modId: number;
	    modName: string;
	    fileId: number;
	    version: string;
	    dllFiles: string[];
	    installedAt: string;
	
	    static createFrom(source: any = {}) {
	        return new InstalledMod(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.modId = source["modId"];
	        this.modName = source["modName"];
	        this.fileId = source["fileId"];
	        this.version = source["version"];
	        this.dllFiles = source["dllFiles"];
	        this.installedAt = source["installedAt"];
	    }
	}
	export class Uploader {
	    memberId: number;
	    name: string;
	
	    static createFrom(source: any = {}) {
	        return new Uploader(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.memberId = source["memberId"];
	        this.name = source["name"];
	    }
	}
	export class Mod {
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
	    viewerBlocked?: boolean;
	    viewerDownloaded?: any;
	    viewerEndorsed?: any;
	    viewerTracked?: boolean;
	    viewerUpdateAvailable?: any;
	
	    static createFrom(source: any = {}) {
	        return new Mod(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.adultContent = source["adultContent"];
	        this.endorsements = source["endorsements"];
	        this.game = this.convertValues(source["game"], Game);
	        this.modId = source["modId"];
	        this.name = source["name"];
	        this.summary = source["summary"];
	        this.thumbnailUrl = source["thumbnailUrl"];
	        this.thumbnailBlurredUrl = source["thumbnailBlurredUrl"];
	        this.thumbnailLargeUrl = source["thumbnailLargeUrl"];
	        this.thumbnailLargeBlurredUrl = source["thumbnailLargeBlurredUrl"];
	        this.downloads = source["downloads"];
	        this.uid = source["uid"];
	        this.uploader = this.convertValues(source["uploader"], Uploader);
	        this.createdAt = source["createdAt"];
	        this.updatedAt = source["updatedAt"];
	        this.viewerBlocked = source["viewerBlocked"];
	        this.viewerDownloaded = source["viewerDownloaded"];
	        this.viewerEndorsed = source["viewerEndorsed"];
	        this.viewerTracked = source["viewerTracked"];
	        this.viewerUpdateAvailable = source["viewerUpdateAvailable"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class UserDetail {
	    member_id: number;
	    member_group_id: number;
	    name: string;
	
	    static createFrom(source: any = {}) {
	        return new UserDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.member_id = source["member_id"];
	        this.member_group_id = source["member_group_id"];
	        this.name = source["name"];
	    }
	}
	export class ModDetail {
	    name: string;
	    summary: string;
	    description: string;
	    picture_url: string;
	    mod_downloads: number;
	    mod_unique_downloads: number;
	    uid: number;
	    mod_id: number;
	    game_id: number;
	    allow_rating: boolean;
	    domain_name: string;
	    category_id: number;
	    version: string;
	    endorsement_count: number;
	    created_timestamp: number;
	    created_time: string;
	    updated_timestamp: number;
	    updated_time: string;
	    author: string;
	    uploaded_by: string;
	    uploaded_users_profile_url: string;
	    contains_adult_content: boolean;
	    status: string;
	    available: boolean;
	    user: UserDetail;
	    endorsement: Endorsement;
	
	    static createFrom(source: any = {}) {
	        return new ModDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.summary = source["summary"];
	        this.description = source["description"];
	        this.picture_url = source["picture_url"];
	        this.mod_downloads = source["mod_downloads"];
	        this.mod_unique_downloads = source["mod_unique_downloads"];
	        this.uid = source["uid"];
	        this.mod_id = source["mod_id"];
	        this.game_id = source["game_id"];
	        this.allow_rating = source["allow_rating"];
	        this.domain_name = source["domain_name"];
	        this.category_id = source["category_id"];
	        this.version = source["version"];
	        this.endorsement_count = source["endorsement_count"];
	        this.created_timestamp = source["created_timestamp"];
	        this.created_time = source["created_time"];
	        this.updated_timestamp = source["updated_timestamp"];
	        this.updated_time = source["updated_time"];
	        this.author = source["author"];
	        this.uploaded_by = source["uploaded_by"];
	        this.uploaded_users_profile_url = source["uploaded_users_profile_url"];
	        this.contains_adult_content = source["contains_adult_content"];
	        this.status = source["status"];
	        this.available = source["available"];
	        this.user = this.convertValues(source["user"], UserDetail);
	        this.endorsement = this.convertValues(source["endorsement"], Endorsement);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ModFile {
	    fileId: number;
	    uid: string;
	    name: string;
	    version: string;
	    description: string;
	    sizeInBytes: any;
	    uri: string;
	    category: string;
	    totalDownloads: number;
	    uniqueDownloads: number;
	    date: number;
	    scannedV2: string;
	    changelogText: string[];
	
	    static createFrom(source: any = {}) {
	        return new ModFile(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.fileId = source["fileId"];
	        this.uid = source["uid"];
	        this.name = source["name"];
	        this.version = source["version"];
	        this.description = source["description"];
	        this.sizeInBytes = source["sizeInBytes"];
	        this.uri = source["uri"];
	        this.category = source["category"];
	        this.totalDownloads = source["totalDownloads"];
	        this.uniqueDownloads = source["uniqueDownloads"];
	        this.date = source["date"];
	        this.scannedV2 = source["scannedV2"];
	        this.changelogText = source["changelogText"];
	    }
	}
	export class Settings {
	    Btd6Directory: string;
	    NexusApiKey: string;
	
	    static createFrom(source: any = {}) {
	        return new Settings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.Btd6Directory = source["Btd6Directory"];
	        this.NexusApiKey = source["NexusApiKey"];
	    }
	}
	

}

