import { Platform } from 'react-native';
export type PlatformData = {
  id: number;
  name: string;
  packageName: string;
  isInstalled: boolean;
}[];
export const platformData = [
  {
    id: Platform.OS === 'ios' ? 1 : 7,
    name: Platform.OS === 'ios' ? 'Text' : 'WhatsApp',
    packageName: Platform.OS === 'ios' ? 'text' : 'com.whatsapp',
    isInstalled: Platform.OS === 'ios' ? true : true,
  },
  {
    id: 3,
    name: 'Twitter',
    packageName: 'com.twitter.android',
    isInstalled: true,
  },
  {
    id: 4,
    name: 'Stories',
    packageName: 'com.instagram.android',
    isInstalled: true,
  },
  {
    id: 4,
    name: 'Direct',
    packageName: 'com.instagram.android',
    isInstalled: true,
  },
  {
    id: 5,
    name: 'Snapchat',
    packageName: 'com.snapchat.android',
    isInstalled: true,
  },
  {
    id: 2,
    name: 'Facebook',
    packageName: 'com.facebook.katana',
    isInstalled: true,
  },
  { id: 9, name: 'Download', packageName: 'download', isInstalled: true },
  { id: 8, name: 'Others', packageName: 'others', isInstalled: true },
];
