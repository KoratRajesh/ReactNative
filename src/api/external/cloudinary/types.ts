export interface UploadImageAPIOptions {
  abortSignal?: AbortSignal;
  type: 'USER_PIC' | 'CHAT_IMAGE' | 'USER_MEME';
  base64?: string;
  filePath: string;
}
