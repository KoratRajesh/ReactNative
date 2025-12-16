#!/bin/bash

# Script to update remaining react-native-video imports to expo-video

# Files that only import VideoRef (just need to change the import)
sed -i '' "s/import { VideoRef } from 'react-native-video';/import { VideoPlayer } from 'expo-video';/g" \
  src/navigation/flows/PostOnboarding/screens/UGC/screens/MemeTagging/components/TopMeme/TopMeme.tsx \
  src/navigation/flows/PostOnboarding/screens/UGC/screens/MemeTagging/components/UploadedTopMeme/UploadedTopMeme.tsx \
  src/navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeCard/MemeCard.tsx

# Files that import ResizeMode and Video (need full component update)
echo "Files requiring manual update:"
echo "- src/navigation/flows/Onboarding/screens/CsAdminMessages/CsAdminMessagesScreen.tsx"
echo "- src/navigation/flows/Onboarding/screens/AppIntroVideo/AppIntroVideoScreen.tsx"
echo "- src/navigation/flows/PostOnboarding/screens/ChatMessages/screens/CsAdminMessages/components/CsAdminMessage/CSAdminMessage.tsx"
echo "- src/navigation/flows/PostOnboarding/screens/CustomerSupport/screens/CsFaqAnswer/components/VideoModalSection/VideoModalSection.tsx"
echo "- src/navigation/flows/PostOnboarding/screens/CustomerSupport/screens/MessageMedia/MessageMediaScreen.tsx"

# Files that only import ResizeMode or VideoRef
sed -i '' "/import { ResizeMode } from 'react-native-video';/d" \
  src/navigation/flows/Login/screens/FUE/FUEScreen.tsx \
  src/navigation/flows/PostOnboarding/screens/MediaPreviews/components/PovCards/PovCards.tsx \
  src/navigation/flows/PostOnboarding/screens/UGC/components/SingleMeme/SingleMeme.tsx \
  src/navigation/flows/PostOnboarding/screens/BehaviorScore/screens/HowToUseSchmooze/HowToUseSchmooze.tsx \
  src/navigation/flows/PostOnboarding/components/profile/ImageListModal/components/ModalItem/ModalItem.tsx \
  src/navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components/Fields/HumorMatch/components/PovCardsPreview/PovCardsPreview.tsx

sed -i '' "/import { ReactVideoSource } from 'react-native-video';/d" \
  src/navigation/flows/PostOnboarding/screens/BehaviorScore/components/BehaviorDetectedModal/BehaviorDetectedModal.tsx

echo "Basic imports updated. Manual updates still needed for Video component usage."
