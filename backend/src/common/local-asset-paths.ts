import { existsSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

function firstExisting(paths: string[]) {
  return paths.find((candidate) => existsSync(candidate)) ?? null;
}

export function resolveLocalAssetDir(folderName: string) {
  return firstExisting([
    resolve(process.cwd(), folderName),
    resolve(process.cwd(), '..', folderName),
    resolve(__dirname, '..', '..', '..', folderName),
  ]);
}

export function buildLibraryUrl(kind: 'employees' | 'events', fileName: string) {
  return `http://localhost:${process.env.PORT ?? 3000}/library/${kind}/${encodeURIComponent(fileName)}`;
}

export function resolvePhotoLocalPath(fileUrl: string) {
  const decodedUrl = decodeURIComponent(fileUrl);

  if (decodedUrl.includes('/library/events/')) {
    const fileName = basename(decodedUrl);
    const eventDir = resolveLocalAssetDir('PhotoOfITdepartment');
    return eventDir ? join(eventDir, fileName) : null;
  }

  if (decodedUrl.includes('/library/employees/')) {
    const fileName = basename(decodedUrl);
    const employeeDir = resolveLocalAssetDir('IT-department employee labeled');
    return employeeDir ? join(employeeDir, fileName) : null;
  }

  if (decodedUrl.includes('/uploads/')) {
    const fileName = basename(decodedUrl);
    return resolve(process.cwd(), 'uploads', fileName);
  }

  return null;
}
