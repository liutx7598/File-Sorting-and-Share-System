export interface RoleOption {
  id: number;
  roleName: string;
  roleCode: string;
  description: string;
}

export interface DepartmentOption {
  id: number;
  departmentName: string;
  parentId: number | null;
}

export interface User {
  id: number;
  username: string;
  realName: string;
  departmentId: number;
  roleId: number;
  avatarUrl: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  roleName: string;
  roleCode: string;
  departmentName: string;
}

export interface FaceResult {
  x: number;
  y: number;
  width: number;
  height: number;
  matchedPersonId: number | null;
  similarityScore: number;
  confirmStatus: 'MATCHED' | 'PENDING' | 'REJECTED';
}

export interface Photo {
  id: number;
  albumId: number;
  fileName: string;
  fileUrl: string;
  thumbnailUrl: string;
  fileSize: number;
  width: number;
  height: number;
  shotTime: string;
  uploadedBy: number;
  uploadedByName: string;
  createdAt: string;
  tags: string[];
  recognizedPeople: number[];
  recognizedPeopleNames: string[];
  faces: FaceResult[];
  description: string;
  albumName: string;
  departmentId: number | null;
  departmentName: string;
  eventType: string;
}

export interface Album {
  id: number;
  name: string;
  eventType: string;
  description: string;
  eventDate: string;
  location: string;
  departmentId: number;
  coverPhotoId: number | null;
  visibility: 'PUBLIC' | 'INTERNAL' | 'DEPARTMENT';
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  departmentName: string;
  createdByName: string;
  coverUrl: string;
  photoCount: number;
  photos?: Photo[];
}

export interface Person {
  id: number;
  name: string;
  employeeNo: string;
  departmentId: number;
  title: string;
  contact: string;
  avatarUrl: string;
  status: string;
  labels: string[];
  samplePhotos: string[];
  featureStatus: 'READY' | 'PENDING';
  createdAt: string;
  updatedAt: string;
  departmentName: string;
  relatedPhotoIds: number[];
  relatedPhotoCount: number;
  relatedPhotos?: Photo[];
}

export interface ShareRecord {
  id: number;
  createdBy: number;
  createdByName: string;
  shareType: 'PHOTO' | 'ALBUM' | 'SEARCH_RESULT';
  targetId: number;
  shareLink: string;
  expiredAt: string | null;
  createdAt: string;
}

export interface DownloadLog {
  id: number;
  userId: number;
  userName: string;
  photoId: number | null;
  photoName: string;
  albumId: number | null;
  albumName: string;
  downloadType: string;
  createdAt: string;
}

export interface SearchLog {
  id: number;
  userId: number;
  userName: string;
  rawQuery: string;
  parsedQuery: Record<string, unknown>;
  resultCount: number;
  createdAt: string;
}

export interface DashboardSummary {
  stats: Array<{ label: string; value: number; unit: string; trend: string }>;
  popularPeople: Array<{ id: number; name: string; count: number }>;
  uploadTrend: Array<{ date: string; count: number }>;
  recentPhotos: Photo[];
  recentShares: ShareRecord[];
}

export interface BootstrapData {
  roles: RoleOption[];
  departments: DepartmentOption[];
  visibilities: Array<{ label: string; value: string }>;
  demoAccounts: Array<{ username: string; password: string; role: string }>;
}

export interface SearchParsedQuery {
  personNames: string[];
  personIds: number[];
  departmentName: string | null;
  eventType: string | null;
  dateRange: { start: string; end: string } | null;
  photoType: 'GROUP' | 'SINGLE' | 'ALL';
  intent: 'SEARCH' | 'DOWNLOAD';
}

export interface SearchResponse {
  rawQuery: string;
  parsedQuery: SearchParsedQuery;
  results: Photo[];
  suggestions: string[];
}
