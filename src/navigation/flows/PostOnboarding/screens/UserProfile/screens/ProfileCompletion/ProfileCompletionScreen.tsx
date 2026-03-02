import { View } from 'react-native';
import {
  CollegeField,
  Footer,
  Header,
  PronounField,
  WorkField,
} from './components';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import type { Props, RenderedComponentProps } from './types';
import { ReactNode, useCallback, useRef } from 'react';
import styles from './styles';

const ProfileCompletionScreen = ({ navigation, route }: Props) => {
  const { field } = route.params;

  const onTapClose = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  // const appState = useRef(AppState.currentState);
  // const backgroundStartTime = useRef<number | null>(null);
  // const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  // useEffect(() => {
  //   const handleAppStateChange = (nextAppState: AppStateStatus) => {
  //     if (
  //       appState.current.match(/active|inactive/) &&
  //       nextAppState === 'background'
  //     ) {
  //       backgroundStartTime.current = Date.now();
  //     }
  //     if (
  //       appState.current === 'background' &&
  //       nextAppState.match(/active|inactive/)
  //     ) {
  //       if (backgroundStartTime.current) {
  //         const timeSpent = Date.now() - backgroundStartTime.current;
  //         setTotalBackgroundTime((prev) => prev + timeSpent);
  //         backgroundStartTime.current = null;
  //       }
  //     }
  //     appState.current = nextAppState;
  //   };
  //   const subscription = AppState.addEventListener(
  //     'change',
  //     handleAppStateChange
  //   );
  //   return () => {
  //     subscription.remove();
  //   };
  // }, [totalBackgroundTime]);

  const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);
  const showSaveButton = true;
  const showSkipButton = true;
  const onPressSave = () => {};
  const onPressSkip = () => {};

  const currentField = field;

  return (
    <ScreenFrame screenName="ProfileCompletion">
      <View style={styles.wrapper}>
        <Header progress={80} title={currentField} onTapBack={onTapClose} />
        <View style={styles.bodyWrap}>
          <RenderedFieldList field={currentField} />
        </View>
        <Footer
          isShowSaveButton={showSaveButton}
          isShowSkipButton={showSkipButton}
          onPressSave={onPressSave}
          onPressSkip={onPressSkip}
        />
      </View>
      <BottomSheet ref={aiComplimentGuideSheetRef}>
        <View />
      </BottomSheet>
    </ScreenFrame>
  );
};

const RenderedFieldList = ({ field }: RenderedComponentProps) => {
  let componentToRender: ReactNode = null;

  // console.log('=====>>> ', field);
  switch (field) {
    case 'Pronoun':
      componentToRender = <PronounField />;
      break;
    case 'Work':
      componentToRender = <WorkField />;
      break;
    case 'College':
      componentToRender = <CollegeField />;
      break;
    default:
      break;
  }

  return componentToRender;
};

export default ProfileCompletionScreen;
