export interface ShareMethodArgs {
  url: string;
  type: 'image' | 'video';
  isLocal?: boolean;
}

export interface SMSShareMethodArgs extends ShareMethodArgs {
  contacts: string[];
}
