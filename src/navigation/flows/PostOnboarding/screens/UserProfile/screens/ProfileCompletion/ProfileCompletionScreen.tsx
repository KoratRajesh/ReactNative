import { View } from 'react-native';
import {
  BioField,
  CollegeField,
  DrinkingField,
  Footer,
  Header,
  HeightField,
  HometownField,
  InterestsField,
  LanguagesField,
  MoviesShowsField,
  PhotosField,
  PlaylistField,
  PromptsField,
  PronounField,
  ReligiousBeliefsField,
  SmokingField,
  VerificationField,
  WorkField,
} from './components';
import { BottomSheet, BottomSheetRef, ScreenFrame } from '@components';
import type { Props, RenderedComponentProps } from './types';
import { ReactNode, useCallback, useRef } from 'react';
import styles from './styles';
import { ProfileCompletionFieldType } from '../../types';
import { ScrollView } from 'react-native-gesture-handler';

const FIELD_TITLE_MAP: Record<ProfileCompletionFieldType, string> = {
  photos: 'Photos',
  pronoun: 'Pronoun',
  work: 'Work',
  college: 'College',
  hometown: 'Hometown',
  languages: 'Languages',
  religiousBeliefs: 'Religious Beliefs',
  height: 'Height',
  drinking: 'Drinking',
  smoking: 'Smoking',
  interests: 'Interests',
  moviesShows: 'Movies / Shows',
  playlist: 'Playlist',
  bio: 'Bio',
  prompts: 'Prompts',
  verification: 'Verification',
};

const ProfileCompletionScreen = ({ navigation, route }: Props) => {
  const { field } = route.params;
  console.log('field', field);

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
  const isSaveButtonDisabled = true;
  const showSaveButton = true;
  const showSkipButton = true;
  const onPressSave = () => {};
  const onPressSkip = () => {};

  const currentField: ProfileCompletionFieldType = 'playlist';

  return (
    <ScreenFrame screenName="ProfileCompletion">
      <View style={styles.wrapper}>
        <Header
          progress={80}
          title={FIELD_TITLE_MAP[currentField]}
          onTapBack={onTapClose}
        />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.bodyWrap}
        >
          <RenderedFieldList field={currentField} />
        </ScrollView>
        <Footer
          isSaveButtonDisabled={isSaveButtonDisabled}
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
    case 'pronoun':
      componentToRender = <PronounField />;
      break;
    case 'work':
      componentToRender = <WorkField />;
      break;
    case 'college':
      componentToRender = <CollegeField />;
      break;
    case 'hometown':
      componentToRender = <HometownField />;
      break;
    case 'languages':
      componentToRender = <LanguagesField />;
      break;
    case 'religiousBeliefs':
      componentToRender = <ReligiousBeliefsField />;
      break;
    case 'height':
      componentToRender = <HeightField />;
      break;
    case 'drinking':
      componentToRender = <DrinkingField />;
      break;
    case 'smoking':
      componentToRender = <SmokingField />;
      break;
    case 'bio':
      componentToRender = <BioField />;
      break;
    case 'prompts':
      componentToRender = <PromptsField />;
      break;
    case 'interests':
      componentToRender = <InterestsField />;
      break;
    case 'moviesShows':
      componentToRender = <MoviesShowsField />;
      break;
    case 'playlist':
      componentToRender = <PlaylistField />;
      break;
    case 'photos':
      componentToRender = <PhotosField />;
      break;
    case 'verification':
      componentToRender = <VerificationField />;
      break;
    default:
      break;
  }

  return componentToRender;
};

export default ProfileCompletionScreen;
