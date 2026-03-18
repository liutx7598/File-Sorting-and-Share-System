import { Injectable } from '@nestjs/common';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { buildLibraryUrl, resolveLocalAssetDir } from '../common/local-asset-paths';

export interface RoleRecord {
  id: number;
  roleName: string;
  roleCode: string;
  description: string;
}

export interface DepartmentRecord {
  id: number;
  departmentName: string;
  parentId: number | null;
}

export interface UserRecord {
  id: number;
  username: string;
  password: string;
  realName: string;
  departmentId: number;
  roleId: number;
  avatarUrl: string;
  status: 'ACTIVE' | 'DISABLED';
  createdAt: string;
  updatedAt: string;
}

export interface AlbumRecord {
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
}

export interface FaceResultRecord {
  x: number;
  y: number;
  width: number;
  height: number;
  matchedPersonId: number | null;
  similarityScore: number;
  confirmStatus: 'MATCHED' | 'PENDING' | 'REJECTED';
}

export interface PhotoRecord {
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
  createdAt: string;
  tags: string[];
  recognizedPeople: number[];
  faces: FaceResultRecord[];
  description: string;
}

export interface PersonRecord {
  id: number;
  name: string;
  employeeNo: string;
  departmentId: number;
  title: string;
  contact: string;
  avatarUrl: string;
  status: 'ACTIVE' | 'DISABLED';
  labels: string[];
  samplePhotos: string[];
  featureStatus: 'READY' | 'PENDING';
  createdAt: string;
  updatedAt: string;
}

export interface ShareRecord {
  id: number;
  createdBy: number;
  shareType: 'PHOTO' | 'ALBUM' | 'SEARCH_RESULT';
  targetId: number;
  shareLink: string;
  expiredAt: string | null;
  createdAt: string;
}

export interface DownloadLogRecord {
  id: number;
  userId: number;
  photoId: number | null;
  albumId: number | null;
  downloadType: 'SINGLE' | 'BATCH' | 'ALBUM';
  createdAt: string;
}

export interface SearchLogRecord {
  id: number;
  userId: number;
  rawQuery: string;
  parsedQuery: Record<string, unknown>;
  resultCount: number;
  createdAt: string;
}

const rolesSeed: RoleRecord[] = [
  { id: 1, roleName: '超级管理员', roleCode: 'SUPER_ADMIN', description: '拥有全部权限与系统配置能力' },
  { id: 2, roleName: '普通管理员', roleCode: 'ADMIN', description: '负责相册、照片、人员底库管理' },
  { id: 3, roleName: '上传人员', roleCode: 'UPLOADER', description: '负责活动照片上传与整理' },
  { id: 4, roleName: '浏览用户', roleCode: 'VIEWER', description: '可浏览与检索授权范围内照片' },
];

const departmentsSeed: DepartmentRecord[] = [
  { id: 1, departmentName: '综合管理部', parentId: null },
  { id: 2, departmentName: '市场部', parentId: null },
  { id: 3, departmentName: '宣传部', parentId: null },
  { id: 4, departmentName: '人力资源部', parentId: null },
  { id: 5, departmentName: '技术中心', parentId: null },
];

const usersSeed: UserRecord[] = [
  {
    id: 1,
    username: 'admin',
    password: 'Admin@123',
    realName: '系统管理员',
    departmentId: 1,
    roleId: 1,
    avatarUrl: 'https://placehold.co/160x160/0F4C81/FFFFFF?text=AD',
    status: 'ACTIVE',
    createdAt: '2026-03-10T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 2,
    username: 'chenyan',
    password: 'Upload@123',
    realName: '陈妍',
    departmentId: 3,
    roleId: 3,
    avatarUrl: 'https://placehold.co/160x160/2A6F97/FFFFFF?text=CY',
    status: 'ACTIVE',
    createdAt: '2026-03-11T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 3,
    username: 'liwei',
    password: 'Viewer@123',
    realName: '李伟',
    departmentId: 2,
    roleId: 4,
    avatarUrl: 'https://placehold.co/160x160/457B9D/FFFFFF?text=LW',
    status: 'ACTIVE',
    createdAt: '2026-03-12T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
];

const personsSeed: PersonRecord[] = [
  {
    id: 1,
    name: '张三',
    employeeNo: 'EMP1001',
    departmentId: 2,
    title: '市场经理',
    contact: '13800000001',
    avatarUrl: 'https://placehold.co/240x240/1D3557/FFFFFF?text=ZS',
    status: 'ACTIVE',
    labels: ['培训讲师', '活动常驻'],
    samplePhotos: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    ],
    featureStatus: 'READY',
    createdAt: '2025-10-01T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 2,
    name: '李四',
    employeeNo: 'EMP1002',
    departmentId: 4,
    title: '培训主管',
    contact: '13800000002',
    avatarUrl: 'https://placehold.co/240x240/457B9D/FFFFFF?text=LS',
    status: 'ACTIVE',
    labels: ['培训组织者'],
    samplePhotos: [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    ],
    featureStatus: 'READY',
    createdAt: '2025-10-01T08:30:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 3,
    name: '王老师',
    employeeNo: 'EMP1003',
    departmentId: 4,
    title: '企业内训顾问',
    contact: '13800000003',
    avatarUrl: 'https://placehold.co/240x240/264653/FFFFFF?text=WL',
    status: 'ACTIVE',
    labels: ['顾问老师', '会议嘉宾'],
    samplePhotos: [
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    ],
    featureStatus: 'READY',
    createdAt: '2025-11-01T09:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 4,
    name: '赵敏',
    employeeNo: 'EMP1004',
    departmentId: 3,
    title: '宣传专员',
    contact: '13800000004',
    avatarUrl: 'https://placehold.co/240x240/8D99AE/FFFFFF?text=ZM',
    status: 'ACTIVE',
    labels: ['宣传摄影', '活动记录'],
    samplePhotos: [
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=400&q=80',
    ],
    featureStatus: 'PENDING',
    createdAt: '2025-11-15T10:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
];

const albumsSeed: AlbumRecord[] = [
  {
    id: 1,
    name: '2025 年度新员工培训',
    eventType: '培训',
    description: '覆盖企业文化、制度流程与岗位协作的综合培训活动。',
    eventDate: '2025-10-12T09:00:00.000Z',
    location: '总部 5 楼培训室',
    departmentId: 4,
    coverPhotoId: 1,
    visibility: 'INTERNAL',
    createdBy: 1,
    createdAt: '2025-10-12T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 2,
    name: '市场部春季团建',
    eventType: '团建',
    description: '市场部在郊外营地开展的团队协作和宣传素材拍摄活动。',
    eventDate: '2025-04-18T09:00:00.000Z',
    location: '青山湖营地',
    departmentId: 2,
    coverPhotoId: 3,
    visibility: 'DEPARTMENT',
    createdBy: 2,
    createdAt: '2025-04-18T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 3,
    name: '2024 党建主题活动',
    eventType: '党建',
    description: '党建主题学习与参观交流活动。',
    eventDate: '2024-09-20T09:00:00.000Z',
    location: '红色教育基地',
    departmentId: 1,
    coverPhotoId: 5,
    visibility: 'INTERNAL',
    createdBy: 1,
    createdAt: '2024-09-20T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
  {
    id: 4,
    name: '2025 年度战略研讨会',
    eventType: '会议',
    description: '管理层与各部门骨干参加的战略规划研讨会议。',
    eventDate: '2025-11-08T09:00:00.000Z',
    location: '行政楼报告厅',
    departmentId: 1,
    coverPhotoId: 7,
    visibility: 'INTERNAL',
    createdBy: 1,
    createdAt: '2025-11-08T08:00:00.000Z',
    updatedAt: '2026-03-17T08:00:00.000Z',
  },
];

const photosSeed: PhotoRecord[] = [
  {
    id: 1,
    albumId: 1,
    fileName: 'training-group-01.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80',
    fileSize: 4213120,
    width: 1200,
    height: 800,
    shotTime: '2025-10-12T09:30:00.000Z',
    uploadedBy: 2,
    createdAt: '2025-10-12T10:00:00.000Z',
    tags: ['培训', '合照', '企业文化'],
    recognizedPeople: [1, 2, 4],
    faces: [
      { x: 12, y: 24, width: 20, height: 32, matchedPersonId: 1, similarityScore: 0.97, confirmStatus: 'MATCHED' },
      { x: 44, y: 26, width: 18, height: 30, matchedPersonId: 2, similarityScore: 0.95, confirmStatus: 'MATCHED' },
      { x: 68, y: 20, width: 16, height: 28, matchedPersonId: 4, similarityScore: 0.88, confirmStatus: 'MATCHED' },
    ],
    description: '新员工培训开班合照',
  },
  {
    id: 2,
    albumId: 1,
    fileName: 'training-speaker-02.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80',
    fileSize: 3632211,
    width: 1200,
    height: 800,
    shotTime: '2025-10-12T10:15:00.000Z',
    uploadedBy: 2,
    createdAt: '2025-10-12T10:30:00.000Z',
    tags: ['培训', '讲师', '课堂'],
    recognizedPeople: [1],
    faces: [{ x: 36, y: 18, width: 24, height: 40, matchedPersonId: 1, similarityScore: 0.98, confirmStatus: 'MATCHED' }],
    description: '张三在台上进行课程讲解',
  },
  {
    id: 3,
    albumId: 2,
    fileName: 'team-building-01.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
    fileSize: 4460032,
    width: 1200,
    height: 800,
    shotTime: '2025-04-18T11:30:00.000Z',
    uploadedBy: 2,
    createdAt: '2025-04-18T12:00:00.000Z',
    tags: ['团建', '市场部', '合照'],
    recognizedPeople: [1, 4],
    faces: [
      { x: 18, y: 18, width: 20, height: 32, matchedPersonId: 1, similarityScore: 0.96, confirmStatus: 'MATCHED' },
      { x: 52, y: 24, width: 18, height: 30, matchedPersonId: 4, similarityScore: 0.9, confirmStatus: 'MATCHED' },
    ],
    description: '市场部团建分组活动合照',
  },
  {
    id: 4,
    albumId: 2,
    fileName: 'team-building-02.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=600&q=80',
    fileSize: 2980032,
    width: 1200,
    height: 800,
    shotTime: '2025-04-18T14:10:00.000Z',
    uploadedBy: 2,
    createdAt: '2025-04-18T14:30:00.000Z',
    tags: ['团建', '笑脸', '单人'],
    recognizedPeople: [4],
    faces: [{ x: 34, y: 20, width: 26, height: 42, matchedPersonId: 4, similarityScore: 0.91, confirmStatus: 'MATCHED' }],
    description: '赵敏在互动环节中抓拍',
  },
  {
    id: 5,
    albumId: 3,
    fileName: 'party-building-01.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80',
    fileSize: 3520091,
    width: 1200,
    height: 800,
    shotTime: '2024-09-20T09:40:00.000Z',
    uploadedBy: 1,
    createdAt: '2024-09-20T10:00:00.000Z',
    tags: ['党建', '参观', '合照'],
    recognizedPeople: [2],
    faces: [{ x: 58, y: 28, width: 20, height: 34, matchedPersonId: 2, similarityScore: 0.94, confirmStatus: 'MATCHED' }],
    description: '党建活动现场合照',
  },
  {
    id: 6,
    albumId: 3,
    fileName: 'party-building-02.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=600&q=80',
    fileSize: 2876001,
    width: 1200,
    height: 800,
    shotTime: '2024-09-20T13:20:00.000Z',
    uploadedBy: 1,
    createdAt: '2024-09-20T13:40:00.000Z',
    tags: ['党建', '交流'],
    recognizedPeople: [2, 3],
    faces: [
      { x: 24, y: 18, width: 20, height: 30, matchedPersonId: 2, similarityScore: 0.93, confirmStatus: 'MATCHED' },
      { x: 64, y: 20, width: 22, height: 36, matchedPersonId: 3, similarityScore: 0.87, confirmStatus: 'MATCHED' },
    ],
    description: '党建活动交流讨论环节',
  },
  {
    id: 7,
    albumId: 4,
    fileName: 'meeting-01.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=600&q=80',
    fileSize: 3199001,
    width: 1200,
    height: 800,
    shotTime: '2025-11-08T09:40:00.000Z',
    uploadedBy: 1,
    createdAt: '2025-11-08T10:00:00.000Z',
    tags: ['会议', '讨论', '高层'],
    recognizedPeople: [1, 3],
    faces: [
      { x: 12, y: 16, width: 18, height: 30, matchedPersonId: 1, similarityScore: 0.92, confirmStatus: 'MATCHED' },
      { x: 44, y: 18, width: 18, height: 30, matchedPersonId: 3, similarityScore: 0.89, confirmStatus: 'MATCHED' },
    ],
    description: '战略研讨会议程讨论',
  },
  {
    id: 8,
    albumId: 4,
    fileName: 'meeting-02.jpg',
    fileUrl: 'https://images.unsplash.com/photo-1542744173-05336fcc7ad4?auto=format&fit=crop&w=1200&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1542744173-05336fcc7ad4?auto=format&fit=crop&w=600&q=80',
    fileSize: 3899001,
    width: 1200,
    height: 800,
    shotTime: '2025-11-08T14:20:00.000Z',
    uploadedBy: 1,
    createdAt: '2025-11-08T14:30:00.000Z',
    tags: ['会议', '合影', '总结'],
    recognizedPeople: [1, 2, 3],
    faces: [
      { x: 18, y: 20, width: 18, height: 30, matchedPersonId: 1, similarityScore: 0.93, confirmStatus: 'MATCHED' },
      { x: 42, y: 22, width: 18, height: 30, matchedPersonId: 2, similarityScore: 0.91, confirmStatus: 'MATCHED' },
      { x: 66, y: 18, width: 18, height: 30, matchedPersonId: 3, similarityScore: 0.9, confirmStatus: 'MATCHED' },
    ],
    description: '会议结束后的集体合影',
  },
];

const sharesSeed: ShareRecord[] = [
  {
    id: 1,
    createdBy: 1,
    shareType: 'ALBUM',
    targetId: 1,
    shareLink: 'https://photo.demo/share/album-1',
    expiredAt: '2026-03-25T12:00:00.000Z',
    createdAt: '2026-03-16T09:00:00.000Z',
  },
  {
    id: 2,
    createdBy: 2,
    shareType: 'SEARCH_RESULT',
    targetId: 3,
    shareLink: 'https://photo.demo/share/search-3',
    expiredAt: null,
    createdAt: '2026-03-16T12:00:00.000Z',
  },
];

const downloadLogsSeed: DownloadLogRecord[] = [
  {
    id: 1,
    userId: 1,
    photoId: 8,
    albumId: null,
    downloadType: 'SINGLE',
    createdAt: '2026-03-16T13:20:00.000Z',
  },
  {
    id: 2,
    userId: 3,
    photoId: null,
    albumId: 1,
    downloadType: 'ALBUM',
    createdAt: '2026-03-16T15:00:00.000Z',
  },
];

const searchLogsSeed: SearchLogRecord[] = [
  {
    id: 1,
    userId: 1,
    rawQuery: '帮我找去年培训里有张三的照片',
    parsedQuery: { personNames: ['张三'], eventType: '培训', dateRange: { year: 2025 } },
    resultCount: 2,
    createdAt: '2026-03-16T09:45:00.000Z',
  },
  {
    id: 2,
    userId: 3,
    rawQuery: '查一下市场部团建活动的合照',
    parsedQuery: { departmentName: '市场部', eventType: '团建', photoType: 'GROUP' },
    resultCount: 1,
    createdAt: '2026-03-16T16:05:00.000Z',
  },
];

@Injectable()
export class MockDatabaseService {
  roles = structuredClone(rolesSeed);
  departments = structuredClone(departmentsSeed);
  users = structuredClone(usersSeed);
  albums = structuredClone(albumsSeed);
  photos = structuredClone(photosSeed);
  persons = structuredClone(personsSeed);
  shares = structuredClone(sharesSeed);
  downloadLogs = structuredClone(downloadLogsSeed);
  searchLogs = structuredClone(searchLogsSeed);

  constructor() {
    this.bootstrapImportedAssets();
  }

  private getNextId(items: Array<{ id: number }>) {
    return Math.max(...items.map((item) => item.id), 0) + 1;
  }

  sanitizeUser(user: UserRecord) {
    const role = this.roles.find((item) => item.id === user.roleId);
    const department = this.departments.find((item) => item.id === user.departmentId);
    return {
      id: user.id,
      username: user.username,
      realName: user.realName,
      departmentId: user.departmentId,
      roleId: user.roleId,
      avatarUrl: user.avatarUrl,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      roleName: role?.roleName ?? '',
      roleCode: role?.roleCode ?? '',
      departmentName: department?.departmentName ?? '',
    };
  }

  enrichAlbum(album: AlbumRecord) {
    const department = this.departments.find((item) => item.id === album.departmentId);
    const creator = this.users.find((item) => item.id === album.createdBy);
    const cover = album.coverPhotoId ? this.photos.find((item) => item.id === album.coverPhotoId) : null;
    return {
      ...album,
      departmentName: department?.departmentName ?? '',
      createdByName: creator?.realName ?? '',
      coverUrl: cover?.thumbnailUrl ?? '',
      photoCount: this.photos.filter((item) => item.albumId === album.id).length,
    };
  }

  enrichPerson(person: PersonRecord) {
    const department = this.departments.find((item) => item.id === person.departmentId);
    const relatedPhotos = this.photos.filter((photo) => photo.recognizedPeople.includes(person.id));
    return {
      ...person,
      departmentName: department?.departmentName ?? '',
      relatedPhotoIds: relatedPhotos.map((item) => item.id),
      relatedPhotoCount: relatedPhotos.length,
    };
  }

  enrichPhoto(photo: PhotoRecord) {
    const album = this.albums.find((item) => item.id === photo.albumId);
    const uploader = this.users.find((item) => item.id === photo.uploadedBy);
    const recognizedPeople = photo.recognizedPeople
      .map((id) => this.persons.find((person) => person.id === id))
      .filter(Boolean);

    return {
      ...photo,
      albumName: album?.name ?? '',
      departmentId: album?.departmentId ?? null,
      departmentName:
        this.departments.find((item) => item.id === album?.departmentId)?.departmentName ?? '',
      eventType: album?.eventType ?? '',
      uploadedByName: uploader?.realName ?? '',
      recognizedPeopleNames: recognizedPeople.map((person) => person!.name),
    };
  }

  createUser(payload: Omit<UserRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date().toISOString();
    const nextUser: UserRecord = {
      ...payload,
      id: this.getNextId(this.users),
      createdAt: now,
      updatedAt: now,
    };
    this.users.unshift(nextUser);
    return this.sanitizeUser(nextUser);
  }

  createAlbum(payload: Omit<AlbumRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date().toISOString();
    const nextAlbum: AlbumRecord = {
      ...payload,
      id: this.getNextId(this.albums),
      createdAt: now,
      updatedAt: now,
    };
    this.albums.unshift(nextAlbum);
    return this.enrichAlbum(nextAlbum);
  }

  createPhoto(payload: Omit<PhotoRecord, 'id' | 'createdAt'>) {
    const nextPhoto: PhotoRecord = {
      ...payload,
      id: this.getNextId(this.photos),
      createdAt: new Date().toISOString(),
    };
    this.photos.unshift(nextPhoto);

    const album = this.albums.find((item) => item.id === nextPhoto.albumId);
    if (album && !album.coverPhotoId) {
      album.coverPhotoId = nextPhoto.id;
      album.updatedAt = new Date().toISOString();
    }

    return this.enrichPhoto(nextPhoto);
  }

  createPerson(payload: Omit<PersonRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date().toISOString();
    const nextPerson: PersonRecord = {
      ...payload,
      id: this.getNextId(this.persons),
      createdAt: now,
      updatedAt: now,
    };
    this.persons.unshift(nextPerson);
    return this.enrichPerson(nextPerson);
  }

  createShare(payload: Omit<ShareRecord, 'id' | 'createdAt'>) {
    const nextShare: ShareRecord = {
      ...payload,
      id: this.getNextId(this.shares),
      createdAt: new Date().toISOString(),
    };
    this.shares.unshift(nextShare);
    return nextShare;
  }

  createDownloadLog(payload: Omit<DownloadLogRecord, 'id' | 'createdAt'>) {
    const nextLog: DownloadLogRecord = {
      ...payload,
      id: this.getNextId(this.downloadLogs),
      createdAt: new Date().toISOString(),
    };
    this.downloadLogs.unshift(nextLog);
    return nextLog;
  }

  createSearchLog(payload: Omit<SearchLogRecord, 'id' | 'createdAt'>) {
    const nextLog: SearchLogRecord = {
      ...payload,
      id: this.getNextId(this.searchLogs),
      createdAt: new Date().toISOString(),
    };
    this.searchLogs.unshift(nextLog);
    return nextLog;
  }

  getAlbumById(id: number) {
    return this.albums.find((item) => item.id === id) ?? null;
  }

  getPhotosByAlbumId(albumId: number) {
    return this.photos.filter((item) => item.albumId === albumId);
  }

  getPersonByName(name: string) {
    return this.persons.find((person) => person.name === name) ?? null;
  }

  getPersonById(id: number) {
    return this.persons.find((person) => person.id === id) ?? null;
  }

  applyRecognitionResults(
    albumId: number,
    results: Array<{
      photoId: number;
      fileName: string;
      faces: Array<{
        box: { x: number; y: number; width: number; height: number };
        matchedPersonId: number | null;
        similarity: number;
        status: 'MATCHED' | 'PENDING';
      }>;
      recognizedPersonIds: number[];
      pendingPersonIds: number[];
    }>,
  ) {
    const updatedPhotos: ReturnType<MockDatabaseService['enrichPhoto']>[] = [];

    for (const result of results) {
      const photo =
        this.photos.find((item) => item.id === result.photoId && item.albumId === albumId) ??
        this.photos.find((item) => item.fileName === result.fileName && item.albumId === albumId);
      if (!photo) {
        continue;
      }

      const recognizedIds = Array.from(
        new Set(
          result.recognizedPersonIds.filter((id): id is number => Boolean(this.getPersonById(id))),
        ),
      );
      const pendingIds = Array.from(
        new Set(
          result.pendingPersonIds.filter((id): id is number => Boolean(this.getPersonById(id))),
        ),
      );

      photo.faces = result.faces.map((face) => ({
        x: face.box.x,
        y: face.box.y,
        width: face.box.width,
        height: face.box.height,
        matchedPersonId:
          face.matchedPersonId && this.getPersonById(face.matchedPersonId)
            ? face.matchedPersonId
            : null,
        similarityScore: face.similarity,
        confirmStatus: face.status,
      }));
      photo.recognizedPeople = recognizedIds;

      const dynamicTags = [
        ...recognizedIds
          .map((id) => this.getPersonById(id)?.name)
          .filter(Boolean)
          .map((name) => `\u4eba\u7269:${name}`),
        ...pendingIds
          .map((id) => this.getPersonById(id)?.name)
          .filter(Boolean)
          .map((name) => `\u5f85\u786e\u8ba4:${name}`),
        ...(pendingIds.length ? ['\u5f85\u786e\u8ba4'] : []),
        ...(recognizedIds.length ? ['AI\u5df2\u8bc6\u522b'] : ['\u5f85\u8bc6\u522b']),
      ];
      photo.tags = Array.from(
        new Set(
          [
            ...photo.tags.filter(
              (tag) =>
                !tag.startsWith('\u4eba\u7269:') &&
                !tag.startsWith('\u5f85\u786e\u8ba4:') &&
                tag !== '\u5f85\u786e\u8ba4' &&
                tag !== 'AI\u5df2\u8bc6\u522b' &&
                tag !== '\u5f85\u8bc6\u522b',
            ),
            ...dynamicTags,
          ].filter(Boolean),
        ),
      );

      updatedPhotos.push(this.enrichPhoto(photo));
    }

    return updatedPhotos;
  }

  private bootstrapImportedAssets() {

    this.importEmployeeLibrary();
    this.importEventAlbum();
  }

  private importEmployeeLibrary() {
    const employeeDir = resolveLocalAssetDir('IT-department employee labeled');
    if (!employeeDir || !existsSync(employeeDir)) {
      return;
    }

    const imageFiles = readdirSync(employeeDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(entry.name).toLowerCase()))
      .sort((left, right) => left.name.localeCompare(right.name, 'zh-CN'));

    imageFiles.forEach((file, index) => {
      const personName = file.name.replace(/\.[^.]+$/, '');
      if (this.persons.some((person) => person.name === personName)) {
        return;
      }

      const avatarUrl = buildLibraryUrl('employees', file.name);
      this.createPerson({
        name: personName,
        employeeNo: `IT-${String(index + 1).padStart(3, '0')}`,
        departmentId: 5,
        title: 'IT 部门员工',
        contact: '',
        avatarUrl,
        status: 'ACTIVE',
        labels: ['IT部门', '底库样本', '已导入'],
        samplePhotos: [avatarUrl],
        featureStatus: 'READY',
      });
    });
  }

  private importEventAlbum() {
    const eventDir = resolveLocalAssetDir('PhotoOfITdepartment');
    if (!eventDir || !existsSync(eventDir)) {
      return;
    }

    const imageFiles = readdirSync(eventDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && ['.jpg', '.jpeg', '.png', '.webp'].includes(extname(entry.name).toLowerCase()))
      .sort((left, right) => left.name.localeCompare(right.name, 'en-US'));

    if (!imageFiles.length) {
      return;
    }

    let targetAlbum = this.albums.find((album) => album.name === 'IT 部门活动照片');
    if (!targetAlbum) {
      const firstFileTime = statSync(`${eventDir}\\${imageFiles[0].name}`).mtime.toISOString();
      targetAlbum = this.createAlbum({
        name: 'IT 部门活动照片',
        eventType: '部门活动',
        description: '导入自 PhotoOfITdepartment 文件夹的活动现场照片。',
        eventDate: firstFileTime,
        location: '待补充',
        departmentId: 5,
        coverPhotoId: null,
        visibility: 'INTERNAL',
        createdBy: 1,
      });
    }

    imageFiles.forEach((file) => {
      if (this.photos.some((photo) => photo.albumId === targetAlbum!.id && photo.fileName === file.name)) {
        return;
      }

      const filePath = `${eventDir}\\${file.name}`;
      const stats = statSync(filePath);

      this.createPhoto({
        albumId: targetAlbum!.id,
        fileName: file.name,
        fileUrl: buildLibraryUrl('events', file.name),
        thumbnailUrl: buildLibraryUrl('events', file.name),
        fileSize: stats.size,
        width: 2400,
        height: 1600,
        shotTime: stats.mtime.toISOString(),
        uploadedBy: 1,
        tags: ['IT部门', '活动照片', '待识别'],
        recognizedPeople: [],
        faces: [],
        description: `IT 部门活动现场照片 ${file.name.replace(/\.[^.]+$/, '')}`,
      });
    });
  }
}
