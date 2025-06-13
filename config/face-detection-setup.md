# Face Detection Module Setup Guide

This guide explains how to integrate the embedded face detection functionality into your existing React Native app.

## 📋 Prerequisites

- React Native 0.71+ (your current app)
- iOS 11.0+
- Android API Level 21+
- Expo Dev Client (not Expo Go)

## 📦 Required Dependencies

Add these dependencies to your existing `package.json`:

```bash
# React Native Image Picker (if not already installed)
yarn add react-native-image-picker
```

**Note**: All face detection code is embedded directly in your app. No external packages needed.

## 🍎 iOS Setup

### 1. Add iOS Module to Xcode Project

1. Open your `ios/YourApp.xcworkspace` in Xcode
2. Right-click on your project in the navigator
3. Select "Add Files to [YourApp]"
4. Navigate to `ios/modules/FaceDetection/` and add both files:
   - `FaceDetectionModule.h`
   - `FaceDetectionModule.m`

### 2. Add Required Frameworks

In your iOS project settings:
1. Select your target
2. Go to "Build Phases" → "Link Binary With Libraries"
3. Add these frameworks (if not already present):
   - `Vision.framework`
   - `CoreImage.framework`
   - `AVFoundation.framework`
   - `Accelerate.framework`

### 3. Update Info.plist (if using camera)

Add these permissions to your `ios/YourApp/Info.plist`:

```xml
<key>NSCameraUsageDescription</key>
<string>This app needs camera access for face detection</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>This app needs photo library access for face detection</string>
```

## 🤖 Android Setup

### 1. Add Dependencies to build.gradle

Update your existing `android/app/build.gradle` dependencies section:

```gradle
dependencies {
    // ... your existing dependencies
    
    // Add these Face Detection Dependencies
    implementation 'com.google.mlkit:face-detection:16.1.5'
    implementation 'com.google.android.gms:play-services-mlkit-face-detection:17.1.0'
}
```

### 2. Register the Module

Add the module to your existing `android/app/src/main/java/com/schmooze/MainApplication.java`:

```java
// Add this import at the top with your other imports
import com.schmooze.modules.facedetection.FaceDetectionPackage;

// In your existing getPackages() method, add the face detection package:
@Override
protected List<ReactPackage> getPackages() {
    @SuppressWarnings("UnnecessaryLocalVariable")
    List<ReactPackage> packages = new PackageList(this).getPackages();
    
    // Add this line to your existing packages
    packages.add(new FaceDetectionPackage());
    
    return packages;
}
```

### 3. Add Permissions to AndroidManifest.xml

Update your `android/app/src/main/AndroidManifest.xml`:

```xml
<!-- Add these permissions if not already present -->
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
```

## 📱 Usage in Your App

The face detection functionality is now embedded directly in your app. You can use it in several ways:

### Option 1: Use the Complete Example Component

```typescript
import FaceDetectionExample from './src/components/FaceDetectionExample';

// In any screen or component in your app:
export default function YourScreen() {
  return (
    <View>
      <FaceDetectionExample />
    </View>
  );
}
```

### Option 2: Use the Module Directly

```typescript
import { FaceDetectionModule } from './src/modules/FaceDetection';

const YourComponent = () => {
  useEffect(() => {
    const initFaceDetection = async () => {
      try {
        await FaceDetectionModule.initialize();
        console.log('Face detection ready!');
      } catch (error) {
        console.error('Failed to initialize face detection:', error);
      }
    };
    
    initFaceDetection();
  }, []);

  const handleDetectFaces = async (imageUri: string) => {
    try {
      const result = await FaceDetectionModule.detectFaces(imageUri);
      console.log('Detected faces:', result.faces.length);
    } catch (error) {
      console.error('Face detection failed:', error);
    }
  };

  const handleCompareFaces = async (imageUri1: string, imageUri2: string) => {
    try {
      const result = await FaceDetectionModule.compareFaces(imageUri1, imageUri2);
      console.log('Face similarity:', result.similarity);
    } catch (error) {
      console.error('Face comparison failed:', error);
    }
  };

  // ... rest of your component
};
```

### Option 3: Use Individual Utility Functions

```typescript
import { FaceDetectionUtils } from './src/modules/FaceDetection/utils';

// Filter faces by confidence
const highConfidenceFaces = FaceDetectionUtils.filterFacesByConfidence(faces, 0.8);

// Sort faces by size
const sortedFaces = FaceDetectionUtils.sortFacesBySize(faces);

// Check face overlap
const hasOverlap = FaceDetectionUtils.checkFaceOverlap(face1, face2, 0.3);
```

## 🔧 Configuration Options

### Detection Confidence

```typescript
// Set detection confidence (0.0 - 1.0)
await FaceDetectionModule.setDetectionConfidence(0.8);
```

### Face Comparison Threshold

```typescript
// Compare faces with custom threshold
const result = await FaceDetectionModule.compareFaces(
  embedding1, 
  embedding2, 
  0.7 // 70% similarity threshold
);
```

## 🛠 Development Notes

### Mock Implementation

The current implementation uses:
- **iOS**: Vision framework for face detection + mock embeddings
- **Android**: ML Kit for face detection + mock embeddings

For production use, you may want to replace the mock embedding generation with a proper face recognition model.

### Performance Considerations

- Face detection runs on background threads
- Large images are processed efficiently
- Memory usage is optimized with proper cleanup

### Error Handling

The module provides comprehensive error codes:
- `NOT_INITIALIZED`: Module not initialized
- `IMAGE_ERROR`: Failed to load image
- `DETECTION_ERROR`: Face detection failed
- `EMBEDDING_ERROR`: Face embedding extraction failed
- `COMPARISON_ERROR`: Face comparison failed

## 🧪 Testing

1. **Test Face Detection**:
   ```typescript
   const result = await FaceDetectionModule.detectFaces(imagePath);
   console.log(`Found ${result.faces.length} faces`);
   ```

2. **Test Face Comparison**:
   ```typescript
   const comparison = await FaceDetectionModule.compareFaces(
     embedding1, 
     embedding2, 
     0.6
   );
   console.log(`Similarity: ${comparison.similarity}`);
   ```

## 🐛 Troubleshooting

### iOS Issues

1. **Module not found**: Ensure files are added to Xcode project
2. **Build errors**: Check that frameworks are properly linked
3. **Runtime crashes**: Verify iOS deployment target is 11.0+

### Android Issues

1. **Module not found**: Ensure package is registered in MainApplication.java
2. **ML Kit errors**: Check that Google Play Services are available
3. **Permission errors**: Verify permissions are added to manifest

### Common Issues

1. **Initialization fails**: Check device compatibility
2. **Poor detection**: Ensure good image quality and lighting
3. **Memory issues**: Call cleanup() when done

## 📚 API Reference

See the TypeScript definitions in `src/modules/FaceDetection/FaceDetectionModule.ts` for complete API documentation.

## 🔄 Updates and Maintenance

This module is designed to be self-contained within your app. Updates can be made by modifying the files in:
- `src/modules/FaceDetection/` (TypeScript interface)
- `ios/modules/FaceDetection/` (iOS implementation)
- `android/app/src/main/java/com/schmooze/modules/facedetection/` (Android implementation) 