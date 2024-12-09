import {
  ArrowIcon,
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { Keyboard, Pressable, View, ViewStyle } from 'react-native';
import { colors, dimensions, gradients } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRef, useState } from 'react';
import {
  AddBio,
  AllPrompts,
  CreateOwnPrompt,
  PickPromptRandomly,
} from './components';
import AddPromptSheetContent from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent';
import { BioPromtType } from '../UserProfileEdit/components/Fields/Prompts/components/AddPromptSheetContent/types';

const AddPromptsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const addPromptSheetRef = useRef<BottomSheetRef>(null);
  const [currentPromtType, setCurrentPromtType] = useState(
    (route.params && route.params.type) ?? ''
  );

  const onPressBack = () => {
    if (navigation.canGoBack()) {
      navigation.pop();
    }
  };

  // useEffect(() => {
  //   if (route.params && route.params.type) {
  //     setCurrentPromtType(route.params.type);
  //   }
  // }, [route.params]);

  const selectPromptAndCloseSheet = (type: BioPromtType) => {
    addPromptSheetRef.current?.dismiss();
    setCurrentPromtType(type);
  };

  // const navigateToPrevScreen = useCallback(() => {
  //   if (navigation.canGoBack()) {
  //     navigation.goBack();
  //   }
  // }, [navigation]);

  const onPressHeader = () => {
    Keyboard.dismiss();
    addPromptSheetRef.current?.present();
  };

  const ChildrenComponent = () => {
    const renderComponent = () => {
      switch (currentPromtType) {
        case BioPromtType.AddBio:
          return <AddBio />;
        case BioPromtType.CreatePrompt:
          return <CreateOwnPrompt />;
        case BioPromtType.ExplorePrompts:
          return <AllPrompts />;
        case BioPromtType.PickPrompt:
          return <PickPromptRandomly />;
        default:
          return <View />;
      }
    };
    return renderComponent();
  };

  return (
    <ScreenFrame colors={gradients.primaryWhite} shouldCloseKeyboard={false}>
      <View style={styles.wrapper}>
        <View style={styles.headerWrap}>
          <View style={[styles.gradient, wrapperStyle]}>
            <TopNavIconButton
              icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
              onPress={onPressBack}
            />
            <Pressable style={styles.header} onPress={onPressHeader}>
              <OutlinedText>Add prompts</OutlinedText>
              <View style={styles.arrow}>
                <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
              </View>
            </Pressable>
          </View>
        </View>
        <ChildrenComponent />
      </View>
      <BottomSheet ref={addPromptSheetRef}>
        <AddPromptSheetContent
          isForEdit={false}
          onSelect={selectPromptAndCloseSheet}
        />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default AddPromptsScreen;
