export interface ShareMethodArgs {
  url: string;
  type: 'image' | 'video';
  isLocal?: boolean;
  shareUrl?: string;
  message?: string;
  instaAppId?: string;
  base64Data?: string;
}

export interface SMSShareMethodArgs extends ShareMethodArgs {
  contacts: string[];
}
