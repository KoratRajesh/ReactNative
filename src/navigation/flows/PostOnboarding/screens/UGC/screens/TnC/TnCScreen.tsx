import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';
import {
  useFetchInitData,
  useFetchMemeOfficerData,
  useInitDataMutation,
} from '@hooks';
import { FlatList } from 'react-native-gesture-handler';
import { TnCItem } from './components';
import type { Props } from './types';
import { getMemeFromGallery } from '@utils';

const TnCScreen = ({ navigation }: Props) => {
  const { data } = useFetchInitData({
    select: (data) => data.ugcTermsAndConditions,
  });
  const { data: user } = useFetchMemeOfficerData({});

  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { mutateAsync } = useInitDataMutation();
  const onProceed = async () => {
    await mutateAsync({ ugcTncAccepted: true });
    const images = await getMemeFromGallery({
      maxFiles: 4,
      canUploadVideo: user?.ugcUser.permissions.uploads.video,
    });

    navigation.navigate('MemeTagging', { images: images.slice(0, 4) });
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={navigateToPreviousScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <FastImage
            source={require('@images/UGCFlow/TnCBadge.webp')}
            style={styles.image}
          />
          <StyledText style={styles.headerText} variant="h3">
            To give every one the best experience ...
          </StyledText>
          <View style={styles.flatlistContainer}>
            <FlatList
              data={data}
              renderItem={TnCItem}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          </View>
          <View style={buttonWrapperStyle}>
            <BaseButton label="Accept & Continue" onPress={onProceed} />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default TnCScreen;
