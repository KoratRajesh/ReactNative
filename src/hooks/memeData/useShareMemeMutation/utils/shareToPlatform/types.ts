export interface ShareMethodArgs {
  url: string;
  type: 'image' | 'video';
}

export interface SMSShareMethodArgs extends ShareMethodArgs {
  contacts: string[];
}
