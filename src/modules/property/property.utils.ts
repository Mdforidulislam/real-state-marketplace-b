import { FileType } from '@prisma/client';

export function getFileTypeFromUrl(url: string): FileType {
  const extension = url.split('.').pop()?.toLowerCase();

  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  const videoExtensions = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
  const docExtensions = ['doc', 'docx', 'pdf', 'txt', 'rtf'];

  if (extension && imageExtensions.includes(extension)) return FileType.IMAGE;
  if (extension && videoExtensions.includes(extension)) return FileType.VIDEO;
  if (extension && docExtensions.includes(extension)) return FileType.DOC;

  // fallback to DOC if unknown
  return FileType.DOC;
}
