package com.schmoozeapps.schmooze;

import android.content.ContentUris;
import android.content.Context;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Base64;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;
import android.graphics.Rect;
import android.util.Pair;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import java.io.File;

@ReactModule(name = MobileFaceNetModule.NAME)
public class MobileFaceNetModule extends ReactContextBaseJavaModule {
    public static final String NAME = "MobileFaceNet";
    
    private MobileFaceNet mobileFaceNet;
    
    public MobileFaceNetModule(ReactApplicationContext reactContext) {
        super(reactContext);
        try {
            mobileFaceNet = new MobileFaceNet(reactContext.getAssets());
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
    
    @Override
    @NonNull
    public String getName() {
        return NAME;
    }
    public static List<String> getTop500ImagePaths(Context context) {
        List<String> imagePaths = new ArrayList<>();
        Uri collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

        String[] projection = { 
            MediaStore.Images.Media._ID,
            MediaStore.Images.Media.DATA, // Add DATA column to get file path for filtering
            MediaStore.Images.Media.MIME_TYPE // Add MIME_TYPE to filter image types
        };
        
        String baseSelection = MediaStore.Images.Media.MIME_TYPE + " IN (?, ?, ?, ?, ?)";
        String[] selectionArgs = {
            "image/jpeg",
            "image/jpg", 
            "image/png",
            "image/webp",
            "image/heic"
        };
        
        String sortOrder = MediaStore.Images.Media.DATE_MODIFIED + " DESC";
        
        int totalCount = 0;
        int skippedCount = 0;

        // First, scan camera folder (DCIM/Camera)
        String cameraSelection = baseSelection + " AND " + MediaStore.Images.Media.DATA + " LIKE ?";
        String[] cameraSelectionArgs = new String[selectionArgs.length + 1];
        System.arraycopy(selectionArgs, 0, cameraSelectionArgs, 0, selectionArgs.length);
        cameraSelectionArgs[selectionArgs.length] = "%/DCIM/Camera/%";

        System.out.println("Scanning camera folder first...");
        try (Cursor cursor = context.getContentResolver().query(collection, projection, cameraSelection, cameraSelectionArgs, sortOrder)) {
            if (cursor != null) {
                int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                int dataColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA);
                
                while (cursor.moveToNext() && totalCount < 500) {
                    long id = cursor.getLong(idColumn);
                    String filePath = cursor.getString(dataColumn);
                    
                    if (shouldSkipImage(filePath)) {
                        skippedCount++;
                        continue;
                    }
                    
                    if (!isValidImageFile(filePath)) {
                        skippedCount++;
                        continue;
                    }
                    
                    Uri uri = ContentUris.withAppendedId(collection, id);
                    imagePaths.add(uri.toString());
                    totalCount++;
                }
                
            }
        } catch (Exception e) {
            System.out.println("Error reading camera images: " + e.getMessage());
        }

        if (totalCount < 500) {
            System.out.println("Scanning other folders...");
            String otherSelection = baseSelection + " AND " + MediaStore.Images.Media.DATA + " NOT LIKE ?";
            String[] otherSelectionArgs = new String[selectionArgs.length + 1];
            System.arraycopy(selectionArgs, 0, otherSelectionArgs, 0, selectionArgs.length);
            otherSelectionArgs[selectionArgs.length] = "%/DCIM/Camera/%";

            try (Cursor cursor = context.getContentResolver().query(collection, projection, otherSelection, otherSelectionArgs, sortOrder)) {
                if (cursor != null) {
                    int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                    int dataColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA);
                    
                    while (cursor.moveToNext() && totalCount < 500) {
                        long id = cursor.getLong(idColumn);
                        String filePath = cursor.getString(dataColumn);
                        
                        if (shouldSkipImage(filePath)) {
                            skippedCount++;
                            continue;
                        }
                        
                        if (!isValidImageFile(filePath)) {
                            skippedCount++;
                            continue;
                        }
                        
                        Uri uri = ContentUris.withAppendedId(collection, id);
                        imagePaths.add(uri.toString());
                        totalCount++;
                    }
                }
            } catch (Exception e) {
                System.out.println("Error reading other images: " + e.getMessage());
            }
        }
        
        System.out.println("Total loaded " + totalCount + " images, skipped " + skippedCount + " unwanted images");
        return imagePaths;
    }

    /**
     * Check if the file should be skipped (screenshots, WhatsApp media, etc.)
     */
    private static boolean shouldSkipImage(String filePath) {
        if (filePath == null) {
            return true;
        }
        
        String lowerPath = filePath.toLowerCase();
        
        if (isScreenshotPath(filePath)) {
            return true;
        }
        
        if (isWhatsAppMediaPath(lowerPath)) {
            return true;
        }
        
        if (isOtherUnwantedPath(lowerPath)) {
            return true;
        }
        
        return false;
    }

    private static boolean isScreenshotPath(String filePath) {
        if (filePath == null) {
            return false;
        }
        
        String lowerPath = filePath.toLowerCase();
        
        return lowerPath.contains("/screenshots/") ||
               lowerPath.contains("/screenshot/") ||
               lowerPath.contains("/screen_shots/") ||
               lowerPath.contains("/screen-shots/") ||
               lowerPath.contains("/screenrecorder/") ||
               lowerPath.contains("/screen_recorder/") ||
               lowerPath.contains("/screen-recorder/") ||
               lowerPath.contains("/dcim/screenshots/") ||
               lowerPath.contains("/pictures/screenshots/") ||
               lowerPath.endsWith("/screenshots") ||
               lowerPath.endsWith("/screenshot");
    }
    

    private static boolean isWhatsAppMediaPath(String lowerPath) {
        return lowerPath.contains("/whatsapp/media/") ||
               lowerPath.contains("/whatsapp images/") ||
               lowerPath.contains("/whatsapp video/") ||
               lowerPath.contains("/whatsapp documents/") ||
               lowerPath.contains("/whatsapp animated gifs/") ||
               lowerPath.contains("/whatsapp audio/") ||
               lowerPath.contains("/whatsapp voice notes/") ||
               lowerPath.contains("/whatsapp stickers/") ||
               lowerPath.contains("/whatsapp business/") ||
               lowerPath.contains("/.whatsapp_temp/") ||
               lowerPath.contains("/whatsapp/.trash/") ||
               lowerPath.contains("/whatsapp/media/whatsapp images/sent/") ||
               lowerPath.contains("/whatsapp/media/whatsapp images/private/") ||
               lowerPath.contains("/whatsapp/backups/") ||
               lowerPath.contains("/whatsapp/databases/");
    }

    private static boolean isOtherUnwantedPath(String lowerPath) {
        return lowerPath.contains("/telegram/") ||
               lowerPath.contains("/instagram/") ||
               lowerPath.contains("/facebook/") ||
               lowerPath.contains("/snapchat/") ||
               lowerPath.contains("/tiktok/") ||
               lowerPath.contains("/android_secure/") ||
               lowerPath.contains("/.thumbnails/") ||
               lowerPath.contains("/.temp/") ||
               lowerPath.contains("/temp/") ||
               lowerPath.contains("/cache/") ||
               lowerPath.contains("/.cache/") ||
               lowerPath.contains("/download/") && lowerPath.contains("/.") ||
               lowerPath.contains("/bluetooth/") ||
               lowerPath.contains("/android/data/") ||
               lowerPath.contains("/android/obb/");
    }

    private static boolean isValidImageFile(String filePath) {
        if (filePath == null) {
            return false;
        }
        
        String lowerPath = filePath.toLowerCase();
        
        return lowerPath.endsWith(".jpg") ||
               lowerPath.endsWith(".jpeg") ||
               lowerPath.endsWith(".png") ||
               lowerPath.endsWith(".webp");
    }

    @ReactMethod
    public void compare(String bitmap1, String bitmap2, Promise promise) {
        try {
            System.out.println("Starting face comparison process...");

            Bitmap bmp1 = getBitmapFromString(bitmap1);
            if (bmp1 == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode first bitmap from string");
                return;
            }

            Bitmap face1 = detectAndCropFace(bmp1).second;
            String face1Local = saveBitmapToLocal(face1);
            if (face1 == null) {
                promise.reject("FACE_NOT_FOUND", "No face detected in the provided image");
                return;
            }

            if (mobileFaceNet == null) {
                promise.reject("MODEL_NOT_LOADED", "MobileFaceNet model not loaded");
                return;
            }

            System.out.println("Face detected in input image. Processing gallery images...");

            // Get gallery images
            List<String> imagePaths = getTop500ImagePaths(getReactApplicationContext());
            System.out.println("Found " + imagePaths.size() + " gallery images");


            int numThreads = 1;//Math.min(8, Math.max(2, Runtime.getRuntime().availableProcessors()));
            ExecutorService executor = Executors.newFixedThreadPool(numThreads);
            System.out.println("Using " + numThreads + " threads for parallel processing");

            WritableArray results;
            try {
                List<CompletableFuture<WritableMap>> futures = new ArrayList<>();

                for (int i = 0; i < imagePaths.size(); i++) {
                    final int index = i;
                    final String imagePath = imagePaths.get(i);

                    CompletableFuture<WritableMap> future = CompletableFuture.supplyAsync(() -> {
                        return processGalleryImage(imagePath, face1, face1Local, index);
                    }, executor);

                    futures.add(future);
                }

                results = Arguments.createArray();
                for (CompletableFuture<WritableMap> future : futures) {
                    try {
                        WritableMap result = future.get();
                        results.pushMap(result);
                    } catch (Exception e) {
                        System.err.println("Error getting result from future: " + e.getMessage());
                        WritableMap errorResult = Arguments.createMap();
                        errorResult.putString("similarity", "-69");
                        errorResult.putString("providedImage", face1Local);
                        errorResult.putString("galleryImage", "");
                        errorResult.putString("actualGalleryImage", "");
                        results.pushMap(errorResult);
                    }
                }

                System.out.println("Parallel processing completed. Processed " + results.size() + " images");

            } finally {
                executor.shutdown();
                try {
                    if (!executor.awaitTermination(30, TimeUnit.SECONDS)) {
                        executor.shutdownNow();
                    }
                } catch (InterruptedException e) {
                    executor.shutdownNow();
                    Thread.currentThread().interrupt();
                }
            }

            if (face1 != bmp1) {
                face1.recycle();
            }
            bmp1.recycle();

            System.out.println("Face comparison completed. Processed " + results.size() + " images");
            promise.resolve(results);

        } catch (Exception e) {
            System.err.println("Comparison error: " + e.getMessage());
            e.printStackTrace();
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }

    /**
     * Helper method to process a single gallery image in parallel
     */

    private WritableMap processGalleryImage(String imagePath, Bitmap referenceFace, String referenceFaceLocal, int index) {
        WritableMap faceResult = Arguments.createMap();
        String galleryFaceLocal = "";
        
        try {
            // Load gallery image
            Bitmap galleryBitmap = getBitmapFromString(imagePath);
            if (galleryBitmap == null) {
                faceResult.putString("similarity", "-1.0");
            } else {
                // Detect face in gallery image
                Pair<Map<String, String>, Bitmap> galleryFaceReponse = detectAndCropFace(galleryBitmap);
                Bitmap galleryFace = galleryFaceReponse.second;
                Map<String, String> otherImageDetails = galleryFaceReponse.first;
                galleryFaceLocal = saveBitmapToLocal(galleryFace);
                for(String key : otherImageDetails.keySet()) {
                    faceResult.putString(key, otherImageDetails.get(key));
                }
                if (galleryFace == null) {
                    faceResult.putString("similarity", "-2.0");
                } else {
                    // Compare faces
                    // Note: Ensure MobileFaceNet.compare is thread-safe
                    synchronized (mobileFaceNet) {
                        float similarity = mobileFaceNet.compare(referenceFace, galleryFace);
                        faceResult.putDouble("similarity", similarity);

                        System.out.println("Gallery image " + index + " similarity: " + similarity);
                    }

                    if (galleryFace != galleryBitmap) {
                        galleryFace.recycle();
                    }
                }

                galleryBitmap.recycle();
            }

        } catch (Exception e) {
            System.err.println("Error processing gallery image " + index + ": " + e.getMessage());
            faceResult.putString("similarity", "-69");
        }

        faceResult.putString("providedImage", referenceFaceLocal);
        faceResult.putString("galleryImage", galleryFaceLocal);
        faceResult.putString("actualGalleryImage", imagePath);
        System.out.println("galleryImage: " + galleryFaceLocal);
        
        return faceResult;
    }

    private Pair<Map<String, String>, Bitmap> detectAndCropFace(Bitmap bitmap) {
        if (bitmap == null) {
            return null;
        }

        try {
            FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                    .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                    .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_NONE)
                    .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_NONE)
                    .setMinFaceSize(0.1f)
                    .enableTracking()
                    .build();

            FaceDetector detector = FaceDetection.getClient(options);
            InputImage image = InputImage.fromBitmap(bitmap, 0);

            CountDownLatch latch = new CountDownLatch(1);
            Pair<Map<String, String>, Bitmap>[] resultBitmap = new Pair[1];

            detector.process(image)
                    .addOnSuccessListener(faces -> {
                        try {
                            resultBitmap[0] = processFaceDetectionResult(faces, bitmap);
                        } finally {
                            latch.countDown();
                        }
                    })
                    .addOnFailureListener(e -> {
                        System.err.println("Face detection failed: " + e.getMessage());
                        e.printStackTrace();
                        latch.countDown();
                    });

            boolean completed = latch.await(5, TimeUnit.SECONDS);
            if (!completed) {
                System.err.println("Face detection timed out");
                return null;
            }

            return resultBitmap[0];

        } catch (Exception e) {
            System.err.println("Error in face detection: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    private Pair<Map<String, String>, Bitmap> processFaceDetectionResult(List<Face> faces, Bitmap originalBitmap) {
        if (faces.isEmpty()) {
            System.out.println("No faces detected in image");
            return null;
        }
//        if (faces.size() > 1) {
//            System.out.println("more than one face detected in image"+originalBitmap);
//            return null;
//        }

        // If multiple faces detected, use the largest one
        Face selectedFace = null;
        int maxArea = 0;

        for (Face face : faces) {
            Rect boundingBox = face.getBoundingBox();
            int area = boundingBox.width() * boundingBox.height();
            if (area > maxArea) {
                maxArea = area;
                selectedFace = face;
            }
        }

        if (selectedFace == null) {
            return null;
        }
        Map<String, String>  photoDetailsMap = getPhototAndBackgroundRanks(originalBitmap, selectedFace, faces.size());

        Bitmap croppedFaceBitmap =  cropFaceWithPadding(originalBitmap, selectedFace.getBoundingBox());
        return new Pair<Map<String, String>, Bitmap>(photoDetailsMap, croppedFaceBitmap);

    }

    private Bitmap cropFaceWithPadding(Bitmap originalBitmap, Rect faceRect) {
        try {
            // Add padding around the face (20% on each side)
            float paddingRatio = 0.2f;
            int paddingX = (int) (faceRect.width() * paddingRatio);
            int paddingY = (int) (faceRect.height() * paddingRatio);

            // Calculate crop bounds with padding
            int left = Math.max(0, faceRect.left - paddingX);
            int top = Math.max(0, faceRect.top - paddingY);
            int right = Math.min(originalBitmap.getWidth(), faceRect.right + paddingX);
            int bottom = Math.min(originalBitmap.getHeight(), faceRect.bottom + paddingY);

            int width = right - left;
            int height = bottom - top;

            // Ensure we have valid dimensions
            if (width <= 0 || height <= 0) {
                System.err.println("Invalid crop dimensions");
                return null;
            }

            // Create square crop (face recognition models usually expect square images)
            int size = Math.min(width, height);
            int centerX = left + width / 2;
            int centerY = top + height / 2;

            int squareLeft = Math.max(0, centerX - size / 2);
            int squareTop = Math.max(0, centerY - size / 2);
            int squareRight = Math.min(originalBitmap.getWidth(), squareLeft + size);
            int squareBottom = Math.min(originalBitmap.getHeight(), squareTop + size);

            // Adjust if we hit image boundaries
            if (squareRight - squareLeft != squareBottom - squareTop) {
                int actualSize = Math.min(squareRight - squareLeft, squareBottom - squareTop);
                squareRight = squareLeft + actualSize;
                squareBottom = squareTop + actualSize;
            }

            // Crop the face region
            Bitmap croppedFace = Bitmap.createBitmap(
                    originalBitmap,
                    squareLeft,
                    squareTop,
                    squareRight - squareLeft,
                    squareBottom - squareTop
            );

            System.out.println("Face cropped successfully. Original: " +
                    originalBitmap.getWidth() + "x" + originalBitmap.getHeight() +
                    ", Cropped: " + croppedFace.getWidth() + "x" + croppedFace.getHeight());

            return croppedFace;

        } catch (Exception e) {
            System.err.println("Error cropping face: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
    public static class FaceImageFeatures {
        public float faceSizeRatio;
        public float faceCenteringScore;
        public float brightness;
        public float sharpness;
        public float backgroundComplexity;
        public Bitmap originalBitmap;
        public Rect faceBoundingBox;
        public int smile;
        public int faceCount;
        public float totalScore() {
            float baseScore = faceSizeRatio * 0.1f +
                    faceCenteringScore * 0.2f +
                    brightness * 0.2f +
                    sharpness * 0.2f -
                    backgroundComplexity * 0.1f;
            
            // Apply face count penalty - heavily deprioritize images with != 1 face
            float faceCountMultiplier;
            if (faceCount == 1) {
                faceCountMultiplier = 1.0f; // No penalty for exactly 1 face
            } else if (faceCount == 0) {
                faceCountMultiplier = 0.1f; // Heavy penalty for no faces
            } else {
                // Multiple faces - moderate penalty, but less than no faces
                faceCountMultiplier = 0.3f - (Math.min(faceCount - 1, 5) * 0.05f);
            }
            
            return baseScore * faceCountMultiplier;
        }
    }
    private Map<String, String> getPhototAndBackgroundRanks(Bitmap originalBitmap, Face selectedFace, int facesCount) {
        Map<String, String> result = new HashMap<>();
        if (originalBitmap == null || selectedFace == null) return result;

        FaceImageFeatures features = new FaceImageFeatures();
        Rect bounds = selectedFace.getBoundingBox();
        features.originalBitmap = originalBitmap;
        features.faceBoundingBox = bounds;
        features.faceCount = facesCount;
        float faceArea = bounds.width() * bounds.height();
        float imageArea = originalBitmap.getWidth() * originalBitmap.getHeight();
        features.faceSizeRatio = faceArea / imageArea;

        float faceCenterX = bounds.centerX();
        float imageCenterX = originalBitmap.getWidth() / 2f;
        features.faceCenteringScore = 1f - Math.abs(faceCenterX - imageCenterX) / (originalBitmap.getWidth() / 2f);

        // Aesthetic features
        features.brightness = calculateBrightness(originalBitmap);
        features.sharpness = estimateSharpness(originalBitmap);
        features.backgroundComplexity = estimateBackgroundComplexity(originalBitmap, bounds);
        float totalScore = features.totalScore();

        result.put("faceSizeratio", String.format("%.3f", features.faceSizeRatio));
        result.put("faceCenteringScore", String.format("%.3f", features.faceCenteringScore));
        result.put("brightness", String.format("%.3f", features.brightness));
        result.put("sharpness", String.format("%.3f", features.sharpness));
        result.put("backgroundComplexity", String.format("%.3f", features.backgroundComplexity));
        result.put("faceCount", String.valueOf(features.faceCount));
        result.put("totalScore", String.format("%.3f", totalScore));
        return result;
    }

    /**
     * Calculate the brightness of an image
     * Returns a value between 0.0 (dark) and 1.0 (bright)
     */
    private float calculateBrightness(Bitmap bitmap) {
        if (bitmap == null) return 0.0f;
        
        try {
            // Sample pixels to avoid processing every pixel for performance
            int width = bitmap.getWidth();
            int height = bitmap.getHeight();
            int sampleSize = Math.max(1, Math.min(width, height) / 50); // Sample every nth pixel
            
            long totalBrightness = 0;
            int sampleCount = 0;
            
            for (int y = 0; y < height; y += sampleSize) {
                for (int x = 0; x < width; x += sampleSize) {
                    int pixel = bitmap.getPixel(x, y);
                    
                    // Extract RGB values
                    int r = (pixel >> 16) & 0xFF;
                    int g = (pixel >> 8) & 0xFF;
                    int b = pixel & 0xFF;
                    
                    // Calculate luminance using standard formula
                    int brightness = (int) (0.299 * r + 0.587 * g + 0.114 * b);
                    totalBrightness += brightness;
                    sampleCount++;
                }
            }
            
            if (sampleCount == 0) return 0.0f;
            
            float avgBrightness = (float) totalBrightness / sampleCount;
            return avgBrightness / 255.0f; // Normalize to 0-1 range
            
        } catch (Exception e) {
            System.err.println("Error calculating brightness: " + e.getMessage());
            return 0.0f;
        }
    }

    /**
     * Estimate image sharpness using Laplacian variance
     * Higher values indicate sharper images
     */
    private float estimateSharpness(Bitmap bitmap) {
        if (bitmap == null) return 0.0f;
        
        try {
            int width = bitmap.getWidth();
            int height = bitmap.getHeight();
            
            // Convert to grayscale and apply Laplacian filter
            long sum = 0;
            long sumSquared = 0;
            int count = 0;
            
            // Sample center region for performance
            int startX = width / 4;
            int endX = 3 * width / 4;
            int startY = height / 4;
            int endY = 3 * height / 4;
            
            for (int y = startY + 1; y < endY - 1; y++) {
                for (int x = startX + 1; x < endX - 1; x++) {
                    // Get surrounding pixels
                    int center = getGrayValue(bitmap.getPixel(x, y));
                    int top = getGrayValue(bitmap.getPixel(x, y - 1));
                    int bottom = getGrayValue(bitmap.getPixel(x, y + 1));
                    int left = getGrayValue(bitmap.getPixel(x - 1, y));
                    int right = getGrayValue(bitmap.getPixel(x + 1, y));
                    
                    // Apply Laplacian kernel
                    int laplacian = Math.abs(4 * center - top - bottom - left - right);
                    
                    sum += laplacian;
                    sumSquared += (long) laplacian * laplacian;
                    count++;
                }
            }
            
            if (count == 0) return 0.0f;
            
            // Calculate variance
            double mean = (double) sum / count;
            double variance = ((double) sumSquared / count) - (mean * mean);
            
            // Normalize and return (scale down for reasonable range)
            return (float) Math.min(1.0, variance / 10000.0);
            
        } catch (Exception e) {
            System.err.println("Error estimating sharpness: " + e.getMessage());
            return 0.0f;
        }
    }

    /**
     * Estimate background complexity by analyzing the area outside the face
     * Higher values indicate more complex/busy backgrounds
     */
    private float estimateBackgroundComplexity(Bitmap bitmap, Rect faceRect) {
        if (bitmap == null || faceRect == null) return 0.0f;
        
        try {
            int width = bitmap.getWidth();
            int height = bitmap.getHeight();
            
            // Expand face rect to avoid immediate face area
            int expandedLeft = Math.max(0, faceRect.left - faceRect.width() / 4);
            int expandedTop = Math.max(0, faceRect.top - faceRect.height() / 4);
            int expandedRight = Math.min(width, faceRect.right + faceRect.width() / 4);
            int expandedBottom = Math.min(height, faceRect.bottom + faceRect.height() / 4);
            
            long edgeSum = 0;
            int sampleCount = 0;
            int sampleSize = Math.max(1, Math.min(width, height) / 100);
            
            // Sample background areas and calculate edge intensity
            for (int y = 0; y < height; y += sampleSize) {
                for (int x = 0; x < width; x += sampleSize) {
                    // Skip expanded face area
                    if (x >= expandedLeft && x <= expandedRight && 
                        y >= expandedTop && y <= expandedBottom) {
                        continue;
                    }
                    
                    if (x < width - 1 && y < height - 1) {
                        int pixel1 = getGrayValue(bitmap.getPixel(x, y));
                        int pixel2 = getGrayValue(bitmap.getPixel(x + 1, y));
                        int pixel3 = getGrayValue(bitmap.getPixel(x, y + 1));
                        
                        // Calculate edge intensity using Sobel-like approach
                        int edgeIntensity = Math.abs(pixel1 - pixel2) + Math.abs(pixel1 - pixel3);
                        edgeSum += edgeIntensity;
                        sampleCount++;
                    }
                }
            }
            
            if (sampleCount == 0) return 0.0f;
            
            float avgEdgeIntensity = (float) edgeSum / sampleCount;
            return Math.min(1.0f, avgEdgeIntensity / 128.0f); // Normalize to 0-1 range
            
        } catch (Exception e) {
            System.err.println("Error estimating background complexity: " + e.getMessage());
            return 0.0f;
        }
    }

    private int getGrayValue(int pixel) {
        int r = (pixel >> 16) & 0xFF;
        int g = (pixel >> 8) & 0xFF;
        int b = pixel & 0xFF;
        return (int) (0.299 * r + 0.587 * g + 0.114 * b);
    }

    private Bitmap getBitmapFromString(String encodedString) {
        try {
            if (encodedString.startsWith("data:image")) {
                String base64String = encodedString.substring(encodedString.indexOf(",") + 1);
                byte[] decodedBytes = Base64.decode(base64String, Base64.DEFAULT);
                Bitmap bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
                System.out.println("Decoded base64 bitmap: " + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                return bitmap;
            } else if (encodedString.startsWith("file://") || encodedString.startsWith("content://")) {
                Context context = getReactApplicationContext();
                Uri uri = Uri.parse(encodedString);

                try (InputStream inputStream = context.getContentResolver().openInputStream(uri)) {
                    if (inputStream == null) {
                        System.err.println("Failed to open input stream for URI: " + encodedString);
                        return null;
                    }

                    // First, get bitmap dimensions without loading the full image
                    BitmapFactory.Options options = new BitmapFactory.Options();
                    options.inJustDecodeBounds = true;
                    BitmapFactory.decodeStream(inputStream, null, options);

                    // Close and reopen the stream
                    inputStream.close();
                    InputStream newInputStream = context.getContentResolver().openInputStream(uri);

                    // Calculate sample size to avoid memory issues
                    options.inJustDecodeBounds = false;
                    options.inSampleSize = calculateInSampleSize(options, 1024, 1024); // Max 1024x1024

                    Bitmap bitmap = BitmapFactory.decodeStream(newInputStream, null, options);
                    if (newInputStream != null) {
                        newInputStream.close();
                    }

                    System.out.println("Decoded URI bitmap: " + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                    return bitmap;

                } catch (Exception e) {
                    System.err.println("Error loading bitmap from URI: " + e.getMessage());
                    e.printStackTrace();
                    return null;
                }
            } else {
                // Assume it's a direct base64 string
                byte[] decodedBytes = Base64.decode(encodedString, Base64.DEFAULT);
                Bitmap bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
                System.out.println("Decoded direct base64 bitmap: " + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                return bitmap;
            }
        } catch (Exception e) {
            System.err.println("Error in getBitmapFromString: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
    private int calculateInSampleSize(BitmapFactory.Options options, int reqWidth, int reqHeight) {
        final int height = options.outHeight;
        final int width = options.outWidth;
        int inSampleSize = 1;

        if (height > reqHeight || width > reqWidth) {
            final int halfHeight = height / 2;
            final int halfWidth = width / 2;

            while ((halfHeight / inSampleSize) >= reqHeight && (halfWidth / inSampleSize) >= reqWidth) {
                inSampleSize *= 2;
            }
        }
        return inSampleSize;
    }

    /**
     * Saves a Bitmap to local storage and returns the file path
     * @param bitmap The bitmap to save
     * @param filename Optional filename (without extension). If null, generates a unique name
     * @return String path to the saved image file, or null if saving failed
     */
    private String saveBitmapToLocal(Bitmap bitmap, String filename) {
        if (bitmap == null) {
            System.err.println("Cannot save null bitmap");
            return "";
        }

        try {
            Context context = getReactApplicationContext();
            
            // Use internal storage directory for app-specific files
            File directory = new File(context.getFilesDir(), "face_images");
            if (!directory.exists()) {
                boolean created = directory.mkdirs();
                if (!created) {
                    System.err.println("Failed to create directory: " + directory.getAbsolutePath());
                    return null;
                }
            }

            // Generate filename if not provided
            if (filename == null || filename.trim().isEmpty()) {
                filename = "face_" + System.currentTimeMillis();
            }
            
            // Ensure filename doesn't have extension, we'll add .jpg
            if (filename.endsWith(".jpg") || filename.endsWith(".jpeg") || filename.endsWith(".png")) {
                filename = filename.substring(0, filename.lastIndexOf('.'));
            }

            File imageFile = new File(directory, filename + ".jpg");
            
            // Create FileOutputStream and save the bitmap
            try (java.io.FileOutputStream fos = new java.io.FileOutputStream(imageFile)) {
                boolean saved = bitmap.compress(Bitmap.CompressFormat.JPEG, 90, fos);
                if (!saved) {
                    System.err.println("Failed to compress and save bitmap");
                    return null;
                }
                fos.flush();
            }

            String filePath = imageFile.getAbsolutePath();
            System.out.println("Image saved successfully: " + filePath);
            return filePath;

        } catch (Exception e) {
            System.err.println("Error saving bitmap to local storage: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Overloaded method to save bitmap with auto-generated filename
     */
    private String saveBitmapToLocal(Bitmap bitmap) {
        return saveBitmapToLocal(bitmap, null);
    }

    //optional


    @ReactMethod
    public void testFaceDetection(String imageString, Promise promise) {
        try {
            System.out.println("Testing face detection on single image...");

            Bitmap bitmap = getBitmapFromString(imageString);
            if (bitmap == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode bitmap");
                return;
            }

            System.out.println("Loaded bitmap: " + bitmap.getWidth() + "x" + bitmap.getHeight() +
                    ", config: " + bitmap.getConfig());

            Bitmap face = detectAndCropFace(bitmap).second;

            Map<String, Object> result = new HashMap<>();
            result.put("originalWidth", bitmap.getWidth());
            result.put("originalHeight", bitmap.getHeight());
            result.put("faceDetected", face != null);

            if (face != null) {
                result.put("faceWidth", face.getWidth());
                result.put("faceHeight", face.getHeight());

                // Convert face to base64 for debugging
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                face.compress(Bitmap.CompressFormat.JPEG, 80, baos);
                byte[] byteArray = baos.toByteArray();
                String base64Face = Base64.encodeToString(byteArray, Base64.DEFAULT);
                result.put("faceImage", "data:image/jpeg;base64," + base64Face);

                face.recycle();
            }

            bitmap.recycle();
            promise.resolve(result);

        } catch (Exception e) {
            System.err.println("Test face detection error: " + e.getMessage());
            e.printStackTrace();
            promise.reject("TEST_ERROR", e.getMessage());
        }
    }
}


