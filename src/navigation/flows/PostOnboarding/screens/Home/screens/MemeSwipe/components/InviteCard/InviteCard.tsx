import { View } from 'react-native';
import CardFrame from '../CardFrame';
import { Image } from 'expo-image';
import { styles } from './styles';
import { Button, StyledText } from '@components';

const InviteCard = () => {
  return (
    <CardFrame>
      <View
        style={{
          flexGrow: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <View>
          <Image
            source={require('@assets/images/meme-swipe-screen/minnions.webp')}
            style={styles.image}
          />
          <StyledText style={styles.waitingListText} variant="b-ultra">
            You have joined the waitlist!
          </StyledText>
          <StyledText style={styles.extraText} variant="b1">
            You join 10K+ Indians who will all be let into Schmooze at the same
            time
          </StyledText>
          <View style={styles.moreFunView}>
            <StyledText
              style={styles.moreFunText}
              variant="b2-m"
            >{`Because,\nMore people = More Matches = More fun`}</StyledText>
          </View>
          <StyledText
            style={styles.notifyText}
            variant="b2-m"
          >{`🔔 You will be notified once we are live in India :)`}</StyledText>
          <StyledText
            style={styles.helpText}
            variant="b2"
          >{`Help us open sooner 💚`}</StyledText>
        </View>
        <View style={styles.buttonView}>
          <Button
            colorScheme="purple"
            // icon={<EditIcon size={dimensions[4]} />}
            label="Invite Friends"
            variant="primary"
            onPress={() => console.log('hello')}
          />
        </View>
      </View>
      {/* TODO: Replace hardcoded blurhash value with actual value. */}
    </CardFrame>
  );
};

export default InviteCard;
