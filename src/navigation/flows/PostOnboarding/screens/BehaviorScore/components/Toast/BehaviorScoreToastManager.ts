// import { ImageStyle } from '@d11/react-native-fast-image';
// import { StyleProp } from 'react-native';

// export interface BehaviorScoreToastConfig {
//   title: string;
//   localImage?: number;
//   remoteImage?: string;
//   progress: number;
//   imageIconStyle?: StyleProp<ImageStyle>;
//   duration?: number;
//   increasedBy?: number;
//   highlightedWords: string[];
//   onTapToast: () => void;
// }

// export interface BehaviorScoreToastState {
//   isVisible: boolean;
//   config?: BehaviorScoreToastConfig;
// }

// type Listener = (state: BehaviorScoreToastState) => void;

// class BehaviorScoreToastManager {
//   private listeners: Listener[] = [];
//   private currentState: BehaviorScoreToastState = { isVisible: false };

//   subscribe(listener: Listener): () => void {
//     this.listeners.push(listener);
//     return () => {
//       const index = this.listeners.indexOf(listener);
//       if (index > -1) {
//         this.listeners.splice(index, 1);
//       }
//     };
//   }

//   private notify(state: BehaviorScoreToastState) {
//     this.currentState = state;
//     this.listeners.forEach((listener) => listener(state));
//   }

//   show(config: BehaviorScoreToastConfig) {
//     this.notify({
//       isVisible: true,
//       config,
//     });
//   }

//   hide() {
//     this.notify({
//       isVisible: false,
//     });
//   }
// }

// export const behaviorScoreToast = new BehaviorScoreToastManager();
