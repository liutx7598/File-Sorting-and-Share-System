import { apiClient } from './client';
import type {
  Album,
  BootstrapData,
  DashboardSummary,
  DownloadLog,
  Person,
  Photo,
  SearchLog,
  SearchParsedQuery,
  SearchResponse,
  ShareRecord,
  User,
} from '../types';

export const authApi = {
  async login(payload: { username: string; password: string }) {
    const { data } = await apiClient.post<{ accessToken: string; user: User }>('/auth/login', payload);
    return data;
  },
  async me() {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },
};

export const platformApi = {
  async getBootstrap() {
    const { data } = await apiClient.get<BootstrapData>('/bootstrap');
    return data;
  },
  async getDashboardSummary() {
    const { data } = await apiClient.get<DashboardSummary>('/dashboard/summary');
    return data;
  },
  async getUsers() {
    const { data } = await apiClient.get<User[]>('/users');
    return data;
  },
  async getUserOptions() {
    const { data } = await apiClient.get<{ roles: BootstrapData['roles']; departments: BootstrapData['departments'] }>('/users/options');
    return data;
  },
  async createUser(payload: {
    username: string;
    password: string;
    realName: string;
    departmentId: number;
    roleId: number;
    avatarUrl?: string;
  }) {
    const { data } = await apiClient.post<User>('/users', payload);
    return data;
  },
  async getAlbums() {
    const { data } = await apiClient.get<Album[]>('/albums');
    return data;
  },
  async getAlbum(id: number) {
    const { data } = await apiClient.get<Album>(`/albums/${id}`);
    return data;
  },
  async createAlbum(payload: {
    name: string;
    eventType: string;
    eventDate: string;
    location: string;
    departmentId: number;
    description?: string;
    visibility?: 'PUBLIC' | 'INTERNAL' | 'DEPARTMENT';
  }) {
    const { data } = await apiClient.post<Album>('/albums', payload);
    return data;
  },
  async getPhotos(params?: { albumId?: number; personId?: number; keyword?: string }) {
    const { data } = await apiClient.get<Photo[]>('/photos', { params });
    return data;
  },
  async getPhoto(id: number) {
    const { data } = await apiClient.get<Photo>(`/photos/${id}`);
    return data;
  },
  async uploadPhotos(formData: FormData) {
    const { data } = await apiClient.post<Photo[]>('/photos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async batchDownload(ids: number[]) {
    const { data } = await apiClient.post<{ success: boolean; archiveUrl: string; count: number }>(
      '/photos/batch-download',
      { ids },
    );
    return data;
  },
  async getPersons() {
    const { data } = await apiClient.get<Person[]>('/persons');
    return data;
  },
  async getPerson(id: number) {
    const { data } = await apiClient.get<Person>(`/persons/${id}`);
    return data;
  },
  async createPerson(payload: {
    name: string;
    employeeNo: string;
    departmentId: number;
    title: string;
    contact?: string;
    avatarUrl?: string;
  }) {
    const { data } = await apiClient.post<Person>('/persons', payload);
    return data;
  },
  async rebuildFeatures(id: number) {
    const { data } = await apiClient.post<{ success: boolean; featureStatus: string; message: string }>(
      `/persons/${id}/rebuild-features`,
    );
    return data;
  },
  async naturalLanguageSearch(query: string) {
    const { data } = await apiClient.post<SearchResponse>('/search/natural-language', { query });
    return data;
  },
  async parseQuery(query: string) {
    const { data } = await apiClient.post<SearchParsedQuery>('/ai/parse-query', { query });
    return data;
  },
  async recognizeAlbum(albumId: number) {
    const { data } = await apiClient.post<{
      albumId: number;
      albumName: string;
      modelRepo: string;
      galleryCount: number;
      photoCount: number;
      updatedPhotoCount: number;
      matchedPhotoCount: number;
      faceCount: number;
      matchedFaceCount: number;
    }>('/ai/recognize-album', { albumId });
    return data;
  },
  async getShares() {
    const { data } = await apiClient.get<ShareRecord[]>('/shares');
    return data;
  },
  async createShare(payload: {
    shareType: 'PHOTO' | 'ALBUM' | 'SEARCH_RESULT';
    targetId: number;
    expiredAt?: string;
  }) {
    const { data } = await apiClient.post<ShareRecord>('/shares', payload);
    return data;
  },
  async getDownloadLogs() {
    const { data } = await apiClient.get<DownloadLog[]>('/logs/download');
    return data;
  },
  async getSearchLogs() {
    const { data } = await apiClient.get<SearchLog[]>('/logs/search');
    return data;
  },
  async tagPhoto(photoId: number) {
    const { data } = await apiClient.post<{ recognizedPeople: string[]; tags: string[]; pendingFaces: number }>(
      '/ai/tag-photo',
      { photoId },
    );
    return data;
  },
};
