// import { useNavigation } from '@react-navigation/native';
// import { View } from 'react-native';

// import { BackWithShaftIcon, BaseButton, TopNavIconButton } from '@components';
// import { dimensions } from '@foundation';
// import { useMemeTaggingData } from '@hooks';

// import styles from './styles';
// import { Props } from './types';
// import { SpecificSeedsNavigationProp } from '../../types';
// import { getSelectedSeedsV2 } from '../../../../utils';
// import { AnalyticsManager, EventEnum } from '@managers';

// const Header = ({ onPressSave }: Props) => {
//   const { data: currentMeme } = useMemeTaggingData({
//     select: (data) => data.currentMeme,
//   });

//   const navigation = useNavigation<SpecificSeedsNavigationProp>();
//   const navigateToPrevScreen = () => {
//     if (navigation.canGoBack()) {
//       AnalyticsManager.logEvent({
//         eventType: EventEnum.UGCGroupScreen,
//         eventName: 'Back Button',
//       });

//       navigation.goBack();
//     }
//   };
//   return (
//     <View style={styles.wrapper}>
//       <TopNavIconButton
//         icon={<BackWithShaftIcon size={dimensions[5]} />}
//         onPress={navigateToPrevScreen}
//       />
//       <BaseButton
//         isDisabled={!currentMeme || getSelectedSeedsV2(currentMeme).length < 1}
//         label="Save"
//         size="sm"
//         onPress={onPressSave}
//       />
//     </View>
//   );
// };

// export default Header;
