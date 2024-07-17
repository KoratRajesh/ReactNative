export type Props = {
  onPressChangePersona: () => void;
  onPressAllGifts: () => void;
  clearChat: () => Promise<void>;
  botType?: string;
};
