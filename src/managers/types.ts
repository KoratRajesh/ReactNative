export type PermissionStatus = 'GRANTED' | 'DENIED' | 'NOT_PROMPTED';

export interface PermissionManager {
  readonly getPermissionStatus: () => Promise<PermissionStatus>;
  readonly requestPermission: () => Promise<PermissionStatus>;
}
