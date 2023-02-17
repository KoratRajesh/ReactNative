interface MediaRaw {
  is_deleted: boolean;
  media_id: string;
  type: 'image' | 'gif';
  url: string;
}

interface MediaMessageContentRaw {
  text: null;
  media: MediaRaw[];
}

interface TextMessageContentRaw {
  text: string;
  media: [];
}

export type { MediaMessageContentRaw, MediaRaw, TextMessageContentRaw };
