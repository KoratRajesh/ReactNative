import { Pressable, View } from 'react-native';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import {
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  StyledText,
} from '@components';
import { MemeCreatorInfoBottomSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components';
import { useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';

const FeaturedCreatorField = ({ variant }: Props) => {
  const memeCreatorInfoSheetRef = useRef<BottomSheetRef>(null);
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const btnStyles = {
    color:
      variant === 'blue'
        ? colors.primary.yaleBlue
        : colors.greenShades.gShadesGreen_4,
  };

  const onTapCard = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.FeedScreen,
    //   eventName: 'Pressed Handle',
    //   properties: {
    //     handle_name: item.handleName,
    //   },
    // });
    memeCreatorInfoSheetRef.current?.present();
  };
  //TODO: when use this component then check fallback of image and all

  return (
    <>
      <Pressable
        style={[styles.creatorInfoWrap, backgroundStyles]}
        onPress={onTapCard}
      >
        <View style={styles.creatorInfoView}>
          <FastImage
            resizeMode="contain"
            source={require('@images/UGCFlow/fc-frame.webp')}
            style={styles.creatorImageFrame}
          />
          <FastImage
            resizeMode="cover"
            source={require('@images/ai-bot-screen/roast-image.webp')}
            style={styles.creatorImage}
          />
        </View>
        <View style={styles.creatorInfo}>
          <StyledText style={styles.info} variant="h4">
            Tanish is a featured creator on Schmooze
          </StyledText>
          <StyledText style={[btnStyles, styles.knowMore]} variant="b2-m">
            Know more
            <StyledText>
              <ForwardIcon
                size={12}
                strokeWidth={2}
                color={
                  variant === 'blue'
                    ? colors.primary.yaleBlue
                    : colors.greenShades.gShadesGreen_4
                }
              />
            </StyledText>
          </StyledText>
        </View>
      </Pressable>
      <BottomSheet ref={memeCreatorInfoSheetRef}>
        <MemeCreatorInfoBottomSheet
          bio={''}
          handleName={''}
          linkedPlatformId={0}
          linkedPlatformRedirectUrl={''}
          profilePhoto={''}
          rightSwipes={''}
          totalMemes={''}
        />
      </BottomSheet>
    </>
  );
};

export default FeaturedCreatorField;
