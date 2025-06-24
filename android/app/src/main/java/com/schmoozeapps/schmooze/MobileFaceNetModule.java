package com.schmoozeapps.schmooze;

import android.content.ContentUris;
import android.content.Context;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Base64;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;
import com.facebook.react.modules.core.RCTNativeAppEventEmitter;
import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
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
import com.facebook.react.modules.core.DeviceEventManagerModule;
import android.os.Handler;
import android.os.Looper;

import io.objectbox.query.ObjectWithScore;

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
    
 
    private void emitProgressEvent(String eventName, WritableMap data) {
        try {
            ReactApplicationContext reactContext = getReactApplicationContext();
            if (reactContext != null) {
                System.out.println(">>emitProgressEvent--Emitting event: " + eventName + " with data: " + data.toString());
                
                // For New Architecture, use RCTNativeAppEventEmitter
                Handler mainHandler = new Handler(Looper.getMainLooper());
                mainHandler.post(() -> {
                    try {
                        reactContext
                            .getJSModule(RCTNativeAppEventEmitter.class)
                            .emit(eventName, data);
                        System.out.println(">>emitProgressEvent--Event emitted successfully with RCTNativeAppEventEmitter: " + eventName);
                    } catch (Exception e) {
                        System.err.println(">>emitProgressEvent--Error with RCTNativeAppEventEmitter, trying DeviceEventManagerModule: " + e.getMessage());
                        
                        // Fallback to old approach
                        try {
                            reactContext
                                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                .emit(eventName, data);
                            System.out.println(">>emitProgressEvent--Event emitted successfully with DeviceEventManagerModule: " + eventName);
                        } catch (Exception e2) {
                            System.err.println(">>emitProgressEvent--Both event emission methods failed: " + e2.getMessage());
                            e2.printStackTrace();
                        }
                    }
                });
            } else {
                System.err.println(">>emitProgressEvent--ReactApplicationContext is null");
            }
        } catch (Exception e) {
            System.err.println(">>emitProgressEvent--Error emitting progress event: " + e.getMessage());
            e.printStackTrace();
        }
    }
    public static List<String> getTop500ImagePaths(Context context) {
        List<String> imagePaths = new ArrayList<>();
        Uri collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        int MAX_IMAGES = 3000;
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
                
                while (cursor.moveToNext() && totalCount < MAX_IMAGES) {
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

        System.out.println("Scanning other folders...");
        String otherSelection = baseSelection + " AND " + MediaStore.Images.Media.DATA + " NOT LIKE ?";
        String[] otherSelectionArgs = new String[selectionArgs.length + 1];
        System.arraycopy(selectionArgs, 0, otherSelectionArgs, 0, selectionArgs.length);
        otherSelectionArgs[selectionArgs.length] = "%/DCIM/Camera/%";

        try (Cursor cursor = context.getContentResolver().query(collection, projection, otherSelection, otherSelectionArgs, sortOrder)) {
            if (cursor != null) {
                int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                int dataColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA);

                while (cursor.moveToNext() && totalCount<MAX_IMAGES) {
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
        
        return lowerPath.contains("screen") && (lowerPath.contains("short") || lowerPath.contains("record") || lowerPath.contains("snap"));
    }
    

    private static boolean isWhatsAppMediaPath(String lowerPath) {
        return lowerPath.contains("whatsapp");
    }

    private static boolean isOtherUnwantedPath(String lowerPath) {
        return lowerPath.contains("cache");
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
    private Bitmap enhanceImage(Bitmap original) {
        if (original == null) {
            return null;
        }
        Bitmap enhanced = original.copy(Bitmap.Config.ARGB_8888, true);
        Canvas canvas = new Canvas(enhanced);
        Paint paint = new Paint();

        ColorMatrix colorMatrix = new ColorMatrix();
        colorMatrix.setSaturation(1.1f);

        float brightness = 10f;
        float contrast = 1.1f;

        colorMatrix.set(new float[]{
                contrast, 0, 0, 0, brightness,
                0, contrast, 0, 0, brightness,
                0, 0, contrast, 0, brightness,
                0, 0, 0, 1, 0
        });

        paint.setColorFilter(new ColorMatrixColorFilter(colorMatrix));
        canvas.drawBitmap(original, 0, 0, paint);

        return enhanced;


    }
    @ReactMethod
    public void compare(String providedImagePath, Promise promise){
        mobileFaceNet.removeEmbeddings();
        try{
            long startTime = System.currentTimeMillis();
            WritableArray res = Arguments.createArray();
            WritableMap data = Arguments.createMap();
            Map<String, WritableMap> photoScore = new HashMap<>();
            Bitmap bitmap = getBitmapFromString(providedImagePath);
            if (bitmap == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode first bitmap from string");
                return;
            }
            Bitmap providedFaceBitmap = detectAndCropFace(bitmap).second;
            providedFaceBitmap = enhanceImage(providedFaceBitmap);
            float[] providedFaceEmbeddings;
            String providedFacePath = saveBitmapToLocal(providedFaceBitmap);
            if (providedFaceBitmap == null) {
                promise.reject("FACE_NOT_FOUND", "No face detected in the provided image");
                return;
            }

            if (mobileFaceNet == null) {
                promise.reject("MODEL_NOT_LOADED", "MobileFaceNet model not loaded");
                return;
            }

            System.out.println(">>compare--Face detected in input image. Processing gallery images...");
            //we will use this query the vector db;
            providedFaceEmbeddings = mobileFaceNet.getEmbeddings(providedFaceBitmap);
            if(providedFaceEmbeddings.length==0){
                promise.reject("EMPTY_EMBEDDINGS", "got empty embeddings provided image");
                return;
            }
            long galleryScanStartTime = System.currentTimeMillis();
            List<String> imagePaths = getTop500ImagePaths(getReactApplicationContext());
            double timeTakenToScanGalleryInSec = (double) (System.currentTimeMillis() - galleryScanStartTime) / 1000;
            data.putString("timeTakenToScanGalleryInSec", String.valueOf(timeTakenToScanGalleryInSec));
            System.out.println(">>compare--Found " + imagePaths.size() + " gallery images");
            
            MemoryCheckResult initialMemory = checkMemoryAvailability();
            System.out.println(">>compare--Initial memory state: " + initialMemory.message);
            
            if (!initialMemory.hasSufficientMemory) {
               promise.reject("LOW_MEMORY", "Initial memory state is low");
            }
            
            // Parallel processing setup
            int availableCores = Runtime.getRuntime().availableProcessors();
            int numThreads = (int) (double) (availableCores / 2);//Math.min(8, Math.max(2, Runtime.getRuntime().availableProcessors()));
            ExecutorService executor = Executors.newFixedThreadPool(numThreads);
            System.out.println(">>compare--Using " + numThreads + " threads for parallel processing");

            try {
                int BATCH_SIZE = 10;
                int totalBatches = (int) Math.ceil(imagePaths.size() / (double) BATCH_SIZE);
                
                // Emit initial progress event
                WritableMap initialProgressData = Arguments.createMap();
                initialProgressData.putInt("totalImages", imagePaths.size());
                initialProgressData.putInt("totalBatches", totalBatches);
                initialProgressData.putInt("batchSize", BATCH_SIZE);
                initialProgressData.putInt("numThreads", numThreads);
                initialProgressData.putString("status", "started");
                emitProgressEvent("FaceComparisonStarted", initialProgressData);
                
                for (int batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
                    long batchStartTime = System.currentTimeMillis();
                    
                    // Check memory before processing batch
                    MemoryCheckResult memoryCheck = checkMemoryAvailability();
                    
                    if (!memoryCheck.hasSufficientMemory) {
                        System.out.println(">>compare--Insufficient memory detected. " + memoryCheck.message);

                        // Try to free memory
                        System.gc();
                        try {
                            Thread.sleep(1000); // Give GC time to work
                        } catch (InterruptedException e) {
                            System.out.println(">>landed to catch1");
                            Thread.currentThread().interrupt();
                        }

                        // Recheck memory after GC
                        memoryCheck = checkMemoryAvailability();

                        if (!memoryCheck.hasSufficientMemory) {
                            if(memoryCheck.availableMemoryMB<10){
                                System.out.println(">>compare--Final memory state2: " + memoryCheck.message);
                                break;
                            }else{
                                System.gc();
                                try {
                                    Thread.sleep(1000); // Give GC time to work
                                } catch (InterruptedException e) {
                                    System.out.println(">>landed to catch2");
                                    Thread.currentThread().interrupt();
                                }
                            }
                        }
                    }

                    int startIdx = batchIndex * BATCH_SIZE;
                    int endIdx = Math.min(startIdx + BATCH_SIZE, imagePaths.size());
                    
                    System.out.println(">>compare--Processing batch " + (batchIndex + 1) + "/" + totalBatches + 
                                     " (images " + startIdx + "-" + (endIdx-1) + ") " + memoryCheck.message);
                    
                    List<CompletableFuture<Void>> batchFutures = new ArrayList<>();

                    for (int i = startIdx; i < endIdx; i++) {
                        final int index = i;
                        final String matchedImagePath = imagePaths.get(i);

                        CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                            try {
                                processGalleryImageForEmbeddings(matchedImagePath, providedImagePath, providedFacePath, index);
                                WritableMap photoQuality = getPhotoQualityRanking(matchedImagePath);
                                synchronized (photoScore) {
                                    photoScore.put(matchedImagePath, photoQuality);
                                }
                            } catch (Exception e) {
                                System.err.println(">>compare--Error processing image " + index + ": " + e.getMessage());
                            }
                        }, executor);

                        batchFutures.add(future);
                    }

                    CompletableFuture<Void> batchCompletion = CompletableFuture.allOf(batchFutures.toArray(new CompletableFuture[0]));
                    batchCompletion.get(300, TimeUnit.SECONDS);
                    
                    // Emit progress event after batch completion
                    long batchEndTime = System.currentTimeMillis();
                    double batchProcessingTimeInSec = (double) (batchEndTime - batchStartTime) / 1000;
                    
                    WritableMap progressData = Arguments.createMap();
                    progressData.putInt("currentBatch", batchIndex + 1);
                    progressData.putInt("totalBatches", totalBatches);
                    progressData.putInt("imagesProcessedInBatch", endIdx - startIdx);
                    progressData.putInt("totalImagesProcessed", endIdx);
                    progressData.putInt("totalImages", imagePaths.size());
                    progressData.putDouble("batchProcessingTimeInSec", batchProcessingTimeInSec);
                    progressData.putDouble("progressPercent", ((double) (batchIndex + 1) / totalBatches) * 100);
                    progressData.putString("memoryUsage", String.format("%.1f%%", memoryCheck.memoryUsagePercent));
                    progressData.putString("memoryMessage", memoryCheck.message);
                    
                    double avgBatchTime = (double) (batchEndTime - startTime) / (batchIndex + 1) / 1000;
                    double estimatedTimeRemaining = avgBatchTime * (totalBatches - batchIndex - 1);
                    progressData.putDouble("estimatedTimeRemainingInSec", estimatedTimeRemaining);
                    WritableMap batchData = getProgressData(providedFaceEmbeddings, photoScore);
                    batchData.putMap("progressData", progressData);
                    System.out.println(">>here we go");
                    emitProgressEvent("FaceComparisonProgress", batchData);
                    System.out.println(">>here we go--2");
                }

                System.out.println(">>compare--Parallel processing completed for " + imagePaths.size() + " images");

            } catch (Exception e) {
                System.err.println(">>compare--Error in parallel processing: " + e.getMessage());
                e.printStackTrace();
            } finally {
                executor.shutdown();
                try {
                    if (!executor.awaitTermination(300, TimeUnit.SECONDS)) { // Increased timeout
                        executor.shutdownNow();
                    }
                } catch (InterruptedException e) {
                    executor.shutdownNow();
                    Thread.currentThread().interrupt();
                }
            }
            long gettingDataFromDb = System.currentTimeMillis();
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> temp = mobileFaceNet.getStoredEmbeddings(providedFaceEmbeddings, 10);
            long gotDataFromDb = System.currentTimeMillis();
            long timeToGetDataFromDb = gotDataFromDb - gettingDataFromDb;
            double timeTakenToGetDataFromDbInSec = (double) timeToGetDataFromDb / 1000;
            if(temp.isEmpty()){
                System.out.println(">>compare--no embeddings found in store");
                promise.reject("NO_EMBEDDINGS_FOUND", "no embeddings found in store");
                return;
            }

            for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                WritableMap embeddingsResult = Arguments.createMap();
                ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                embeddingsResult.putString("providedFacePath",imageEmbeddingsObjectBox.providedFacePath);
                embeddingsResult.putString("matchedFacePath",imageEmbeddingsObjectBox.galleryFacePath);
                embeddingsResult.putString("providedImagePath", imageEmbeddingsObjectBox.provideImagePath);
                embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                embeddingsResult.putString("score", String.valueOf(objectWithScore.getScore()));
                embeddingsResult.putString("timeTakenToProcessEachImageInSec", String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                
                // Create a copy of the photo quality data to avoid "Map already consumed" error
                WritableMap originalPhotoQuality = photoScore.get(imageEmbeddingsObjectBox.galleryImagePath);
                if (originalPhotoQuality != null) {
                    embeddingsResult.putMap("photoQuality", copyWritableMap(originalPhotoQuality));
                } else {
                    embeddingsResult.putMap("photoQuality", Arguments.createMap());
                }
                
                res.pushMap(embeddingsResult);
            }
            providedFaceBitmap.recycle();
            bitmap.recycle();
            mobileFaceNet.removeEmbeddings();
            long endTime = System.currentTimeMillis();
            long timeDifferenceInSec = (endTime - startTime) / 1000;
            
            // Add final memory check
            MemoryCheckResult finalMemory = checkMemoryAvailability();
            System.out.println(">>compare--Final memory state: " + finalMemory.message);
            
            data.putArray("data", res);
            data.putString("time", String.valueOf(timeDifferenceInSec));
            data.putString("totalImagesProcessed", String.valueOf(imagePaths.size()));
            data.putString("timeTakenToGetDataFromDbInSec", String.valueOf(timeTakenToGetDataFromDbInSec));
            data.putString("finalMemoryUsage", String.format("%.1f%%", finalMemory.memoryUsagePercent));
            data.putString("finalAvailableMemoryMB", String.valueOf(finalMemory.availableMemoryMB));
            promise.resolve(data);

        }catch (Exception e){
            System.out.println("new compare error:"+ e.getMessage());
            
            // Emit error event
            WritableMap errorData = Arguments.createMap();
            errorData.putString("status", "error");
            errorData.putString("error", e.getMessage());
            emitProgressEvent("FaceComparisonError", errorData);
            
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }
    /**
     * Helper method to copy a WritableMap to avoid "Map already consumed" errors
     */
    private WritableMap copyWritableMap(WritableMap original) {
        try {
            WritableMap copy = Arguments.createMap();
            // Since we know the structure of photoQuality map, we'll copy the known fields
            if (original.hasKey("faceDetectedScore")) copy.putInt("faceDetectedScore", original.getInt("faceDetectedScore"));
            if (original.hasKey("faceSizeScore")) copy.putInt("faceSizeScore", original.getInt("faceSizeScore"));
            if (original.hasKey("faceCenteringScore")) copy.putInt("faceCenteringScore", original.getInt("faceCenteringScore"));
            if (original.hasKey("eyeContactScore")) copy.putInt("eyeContactScore", original.getInt("eyeContactScore"));
            if (original.hasKey("smileScore")) copy.putInt("smileScore", original.getInt("smileScore"));
            if (original.hasKey("brightnessScore")) copy.putInt("brightnessScore", original.getInt("brightnessScore"));
            if (original.hasKey("sharpnessScore")) copy.putInt("sharpnessScore", original.getInt("sharpnessScore"));
            if (original.hasKey("groupShotPenalty")) copy.putInt("groupShotPenalty", original.getInt("groupShotPenalty"));
            if (original.hasKey("selfiePenalty")) copy.putInt("selfiePenalty", original.getInt("selfiePenalty"));
            if (original.hasKey("shirtlessPenalty")) copy.putInt("shirtlessPenalty", original.getInt("shirtlessPenalty"));
            if (original.hasKey("backgroundPenalty")) copy.putInt("backgroundPenalty", original.getInt("backgroundPenalty"));
            if (original.hasKey("totalScore")) copy.putInt("totalScore", original.getInt("totalScore"));
            if (original.hasKey("faceCount")) copy.putInt("faceCount", original.getInt("faceCount"));
            if (original.hasKey("faceSizeRatio")) copy.putDouble("faceSizeRatio", original.getDouble("faceSizeRatio"));
            if (original.hasKey("brightness")) copy.putDouble("brightness", original.getDouble("brightness"));
            if (original.hasKey("sharpness")) copy.putDouble("sharpness", original.getDouble("sharpness"));
            if (original.hasKey("error")) copy.putString("error", original.getString("error"));
            return copy;
        } catch (Exception e) {
            System.err.println("Error copying WritableMap: " + e.getMessage());
            return Arguments.createMap();
        }
    }

    private WritableMap getProgressData(float[] providedFaceEmbeddings,  Map<String, WritableMap> photoScore){
        WritableArray res = Arguments.createArray();
        WritableMap data = Arguments.createMap();
        try{
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> temp = mobileFaceNet.getStoredEmbeddings(providedFaceEmbeddings, Integer.MAX_VALUE);
            for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                WritableMap embeddingsResult = Arguments.createMap();
                ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                embeddingsResult.putString("providedFacePath",imageEmbeddingsObjectBox.providedFacePath);
                embeddingsResult.putString("matchedFacePath",imageEmbeddingsObjectBox.galleryFacePath);
                embeddingsResult.putString("providedImagePath", imageEmbeddingsObjectBox.provideImagePath);
                embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                embeddingsResult.putString("score", String.valueOf(objectWithScore.getScore()));
                embeddingsResult.putString("timeTakenToProcessEachImageInSec", String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                
                // Create a copy of the photo quality data to avoid "Map already consumed" error
                WritableMap originalPhotoQuality = photoScore.get(imageEmbeddingsObjectBox.galleryImagePath);
                if (originalPhotoQuality != null) {
                    embeddingsResult.putMap("photoQuality", copyWritableMap(originalPhotoQuality));
                } else {
                    embeddingsResult.putMap("photoQuality", Arguments.createMap());
                }
                
                res.pushMap(embeddingsResult);
            }
            data.putArray("data", res);
            return  data;
        }catch (Exception e){
            throw new RuntimeException(e);
        }
    }
    private void processGalleryImageForEmbeddings(String matchedImagePath, String providedImagePath, String providedFacePath, int index) {
        Bitmap matchedImageBitmap = null;
        Bitmap enhancedBitmap = null;
        Bitmap matchedFaceBitmap = null;
        
        try {
            long imageProcessingStartTime = System.currentTimeMillis();
            matchedImageBitmap = getBitmapFromString(matchedImagePath);
            if (matchedImageBitmap == null) {
                System.out.println(">>compare--Invalid bitmap for image " + index);
                return;
            }

            enhancedBitmap = enhanceImage(matchedImageBitmap);
            // Recycle original bitmap immediately after enhancement
            if (matchedImageBitmap != enhancedBitmap) {
                matchedImageBitmap.recycle();
                matchedImageBitmap = null;
            }
            
            if (enhancedBitmap == null) {
                System.out.println(">>compare--Failed to enhance image " + index);
                return;
            }

            Pair<Map<String, String>, Bitmap> galleryFaceResponse = detectAndCropFace(enhancedBitmap);
            
            // Recycle enhanced bitmap after face detection
            if (enhancedBitmap != null) {
                enhancedBitmap.recycle();
                enhancedBitmap = null;
            }
            
            if (galleryFaceResponse == null) {
                System.out.println(">>compare--no galleryFaceResponse for image " + index);
                return;
            }

            matchedFaceBitmap = galleryFaceResponse.second;
            if (matchedFaceBitmap == null) {
                System.out.println(">>compare--no matchedFaceBitmap for image " + index);
                return;
            }

            String matchedFacePath = saveBitmapToLocal(matchedFaceBitmap);
            
            float[] matchedFaceEmbeddings;
            synchronized (mobileFaceNet) {
                matchedFaceEmbeddings = mobileFaceNet.getEmbeddings(matchedFaceBitmap);
            }

            if (matchedFaceEmbeddings.length == 0) {
                System.out.println(">>compare--got empty embeddings for matched image " + index);
                return;
            }

            synchronized (mobileFaceNet) {
                long timeTakenToProcessEachImageInSec = (System.currentTimeMillis() - imageProcessingStartTime) /1000;
                mobileFaceNet.storeEmbedding("naame btaya to pehchan bura maan jaigi", matchedImagePath, matchedFacePath, providedImagePath, providedFacePath, matchedFaceEmbeddings, timeTakenToProcessEachImageInSec);
            }

            System.out.println(">>compare--Successfully processed image " + index);

        } catch (Exception e) {
            System.err.println(">>compare--Error processing gallery image " + index + ": " + e.getMessage());
            e.printStackTrace();
        } finally {
            // Ensure all bitmaps are properly recycled
            if (matchedImageBitmap != null && !matchedImageBitmap.isRecycled()) {
                matchedImageBitmap.recycle();
            }
            if (enhancedBitmap != null && !enhancedBitmap.isRecycled()) {
                enhancedBitmap.recycle();
            }
            if (matchedFaceBitmap != null && !matchedFaceBitmap.isRecycled()) {
                matchedFaceBitmap.recycle();
            }
        }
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

            // Wait for face detection to complete (with timeout)
            boolean completed = latch.await(120, TimeUnit.SECONDS);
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
            // Weighted sum - you can tweak weights
            return faceSizeRatio * 0.3f +
                    faceCenteringScore * 0.2f +
                    brightness * 0.2f +
                    sharpness * 0.2f -
                    backgroundComplexity * 0.1f;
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
        features.brightness = 0;//calculateBrightness(originalBitmap);
        features.sharpness = 0;//estimateSharpness(originalBitmap);
        features.backgroundComplexity = 0;//estimateBackgroundComplexity(originalBitmap, bounds);
        float totalScore = features.totalScore();

        result.put("face_size_ratio", String.format("%.3f", features.faceSizeRatio));
        result.put("face_centering_score", String.format("%.3f", features.faceCenteringScore));
        result.put("brightness", String.format("%.3f", features.brightness));
        result.put("sharpness", String.format("%.3f", features.sharpness));
        result.put("background_complexity", String.format("%.3f", features.backgroundComplexity));
        result.put("total_score", String.format("%.3f", totalScore));
        return result;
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
            try (FileOutputStream fos = new FileOutputStream(imageFile)) {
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

    /**
     * Comprehensive photo quality ranking based on specified criteria
     */
    private WritableMap getPhotoQualityRanking(String imagePath) {
        WritableMap result = Arguments.createMap();
        
        try {
            Bitmap bitmap = getBitmapFromString(imagePath);
            if (bitmap == null) {
                result.putInt("totalScore", 0);
                result.putString("error", "Failed to load image");
                return result;
            }

            PhotoQualityFeatures features = extractPhotoQualityFeatures(bitmap);
            
            int faceDetectedScore = calculateFaceDetectedScore(features);
            int faceSizeScore = calculateFaceSizeScore(features);
            int faceCenteringScore = calculateFaceCenteringScore(features);
            int eyeContactScore = calculateEyeContactScore(features);
            int smileScore = calculateSmileScore(features);
            int brightnessScore = calculateBrightnessScore(features);
            int sharpnessScore = calculateSharpnessScore(features);
            int groupShotPenalty = calculateGroupShotPenalty(features);
            int selfiePenalty = calculateSelfiePenalty(features);
            int shirtlessPenalty = calculateShirtlessPenalty(features);
            int backgroundPenalty = calculateBackgroundPenalty(features);

            int totalScore = faceDetectedScore + faceSizeScore + faceCenteringScore +
                           eyeContactScore + smileScore + brightnessScore + sharpnessScore + 
                           groupShotPenalty + selfiePenalty + shirtlessPenalty + backgroundPenalty;

            // Populate result map
            result.putInt("faceDetectedScore", faceDetectedScore);
            result.putInt("faceSizeScore", faceSizeScore);
            result.putInt("faceCenteringScore", faceCenteringScore);
            result.putInt("eyeContactScore", eyeContactScore);
            result.putInt("smileScore", smileScore);
            result.putInt("brightnessScore", brightnessScore);
            result.putInt("sharpnessScore", sharpnessScore);
            result.putInt("groupShotPenalty", groupShotPenalty);
            result.putInt("selfiePenalty", selfiePenalty);
            result.putInt("shirtlessPenalty", shirtlessPenalty);
            result.putInt("backgroundPenalty", backgroundPenalty);
            result.putInt("totalScore", totalScore);
            
            // Additional metadata
            result.putInt("faceCount", features.faceCount);
            result.putDouble("faceSizeRatio", features.faceSizeRatio);
            result.putDouble("brightness", features.brightness);
            result.putDouble("sharpness", features.sharpness);
            
            bitmap.recycle();
            
        } catch (Exception e) {
            System.err.println("Error in photo quality ranking: " + e.getMessage());
            result.putInt("totalScore", 0);
            result.putString("error", e.getMessage());
        }
        
        return result;
    }

    /**
     * Extract all photo quality features from the bitmap
     */
    private PhotoQualityFeatures extractPhotoQualityFeatures(Bitmap bitmap) {
        PhotoQualityFeatures features = new PhotoQualityFeatures();
        
        try {
            // Face detection setup
            FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                    .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                    .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
                    .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL)
                    .setMinFaceSize(0.1f)
                    .enableTracking()
                    .build();

            FaceDetector detector = FaceDetection.getClient(options);
            InputImage image = InputImage.fromBitmap(bitmap, 0);

            CountDownLatch latch = new CountDownLatch(1);

            detector.process(image)
                    .addOnSuccessListener(faces -> {
                        try {
                            features.faces = faces;
                            features.faceCount = faces.size();
                            features.bitmap = bitmap;
                            
                            if (!faces.isEmpty()) {
                                // Find the largest face for analysis
                                Face largestFace = null;
                                int maxArea = 0;
                                for (Face face : faces) {
                                    Rect bounds = face.getBoundingBox();
                                    int area = bounds.width() * bounds.height();
                                    if (area > maxArea) {
                                        maxArea = area;
                                        largestFace = face;
                                    }
                                }
                                features.primaryFace = largestFace;
                                
                                if (largestFace != null) {
                                    Rect bounds = largestFace.getBoundingBox();
                                    float faceArea = bounds.width() * bounds.height();
                                    float imageArea = bitmap.getWidth() * bitmap.getHeight();
                                    features.faceSizeRatio = faceArea / imageArea;
                                    
                                    // Calculate face centering
                                    float faceCenterX = bounds.centerX();
                                    float faceCenterY = bounds.centerY();
                                    float imageCenterX = bitmap.getWidth() / 2f;
                                    float imageCenterY = bitmap.getHeight() / 2f;
                                    
                                    float centerDistanceX = Math.abs(faceCenterX - imageCenterX) / (bitmap.getWidth() / 2f);
                                    float centerDistanceY = Math.abs(faceCenterY - imageCenterY) / (bitmap.getHeight() / 2f);
                                    features.faceCenteringScore = 1f - Math.max(centerDistanceX, centerDistanceY);
                                    
                                    // Get smile and eye status from ML Kit
                                    features.smileProbability = largestFace.getSmilingProbability();
                                    features.leftEyeOpenProbability = largestFace.getLeftEyeOpenProbability();
                                    features.rightEyeOpenProbability = largestFace.getRightEyeOpenProbability();
                                }
                            }
                            
                            // Calculate brightness and sharpness
                            features.brightness = calculateImageBrightness(bitmap);
                            features.sharpness = calculateImageSharpness(bitmap);
                            features.backgroundComplexity = estimateBackgroundComplexity(bitmap, features.primaryFace);
                            features.isSelfie = detectSelfie(bitmap, features.primaryFace);
                            
                        } finally {
                            latch.countDown();
                        }
                    })
                    .addOnFailureListener(e -> {
                        System.err.println("Face detection failed in quality analysis: " + e.getMessage());
                        latch.countDown();
                    });

            // Wait for completion
            latch.await(30, TimeUnit.SECONDS);
            
        } catch (Exception e) {
            System.err.println("Error extracting photo features: " + e.getMessage());
        }
        
        return features;
    }

    // Individual scoring methods
    private int calculateFaceDetectedScore(PhotoQualityFeatures features) {
        return (features.faceCount == 1) ? 2 : 0;
    }

    private int calculateFaceSizeScore(PhotoQualityFeatures features) {
        if (features.faceSizeRatio >= 0.10f && features.faceSizeRatio <= 0.35f) {
            return 1;
        }
        return 0;
    }

    private int calculateFaceCenteringScore(PhotoQualityFeatures features) {
        // Check if face is within center 20% area (means within 40% total area from center)
        return (features.faceCenteringScore >= 0.6f) ? 1 : 0;
    }

    private int calculateEyeContactScore(PhotoQualityFeatures features) {
        if (features.leftEyeOpenProbability != null && features.rightEyeOpenProbability != null) {
            float avgEyeOpen = (features.leftEyeOpenProbability + features.rightEyeOpenProbability) / 2f;
            return (avgEyeOpen > 0.5f) ? 2 : 0; // Approximation for "eyes facing camera"
        }
        return 0;
    }

    private int calculateSmileScore(PhotoQualityFeatures features) {
        if (features.smileProbability != null) {
            return (features.smileProbability > 0.5f) ? 2 : 0;
        }
        return 0;
    }

    private int calculateBrightnessScore(PhotoQualityFeatures features) {
        // Well-lit face: brightness between 0.3 and 0.8
        return (features.brightness >= 0.3f && features.brightness <= 0.8f) ? 1 : 0;
    }

    private int calculateSharpnessScore(PhotoQualityFeatures features) {
        // Sharp face: sharpness above threshold
        return (features.sharpness > 0.6f) ? 2 : 0;
    }

    private int calculateGroupShotPenalty(PhotoQualityFeatures features) {
        return (features.faceCount > 1) ? -2 : 0;
    }

    private int calculateSelfiePenalty(PhotoQualityFeatures features) {
        return features.isSelfie ? -1 : 0;
    }

    private int calculateShirtlessPenalty(PhotoQualityFeatures features) {
        //TODO figure out how to detect clothes on a photo
        return 0;
    }

    private int calculateBackgroundPenalty(PhotoQualityFeatures features) {
        return (features.backgroundComplexity > 0.7f) ? -1 : 0;
    }

    // Feature calculation methods
    private float calculateImageBrightness(Bitmap bitmap) {
        if (bitmap == null) return 0f;
        
        int width = bitmap.getWidth();
        int height = bitmap.getHeight();
        long totalBrightness = 0;
        int pixelCount = 0;
        
        // Sample every 10th pixel for performance
        for (int y = 0; y < height; y += 10) {
            for (int x = 0; x < width; x += 10) {
                int pixel = bitmap.getPixel(x, y);
                int r = Color.red(pixel);
                int g = Color.green(pixel);
                int b = Color.blue(pixel);
                
                // Calculate luminance
                totalBrightness += (long)(0.299 * r + 0.587 * g + 0.114 * b);
                pixelCount++;
            }
        }
        
        return pixelCount > 0 ? (totalBrightness / (float)pixelCount) / 255f : 0f;
    }

    private float calculateImageSharpness(Bitmap bitmap) {
        if (bitmap == null) return 0f;
        
        // Convert to grayscale and apply Sobel operator for edge detection
        int width = bitmap.getWidth();
        int height = bitmap.getHeight();
        
        // Sample a smaller area for performance
        int sampleWidth = Math.min(width, 200);
        int sampleHeight = Math.min(height, 200);
        
        double totalGradient = 0;
        int count = 0;
        
        for (int y = 1; y < sampleHeight - 1; y++) {
            for (int x = 1; x < sampleWidth - 1; x++) {
                // Get surrounding pixels
                int pixel = bitmap.getPixel(x, y);
                int pixelLeft = bitmap.getPixel(x - 1, y);
                int pixelRight = bitmap.getPixel(x + 1, y);
                int pixelUp = bitmap.getPixel(x, y - 1);
                int pixelDown = bitmap.getPixel(x, y + 1);
                
                // Convert to grayscale
                int gray = (int)(0.299 * Color.red(pixel) + 0.587 * Color.green(pixel) + 0.114 * Color.blue(pixel));
                int grayLeft = (int)(0.299 * Color.red(pixelLeft) + 0.587 * Color.green(pixelLeft) + 0.114 * Color.blue(pixelLeft));
                int grayRight = (int)(0.299 * Color.red(pixelRight) + 0.587 * Color.green(pixelRight) + 0.114 * Color.blue(pixelRight));
                int grayUp = (int)(0.299 * Color.red(pixelUp) + 0.587 * Color.green(pixelUp) + 0.114 * Color.blue(pixelUp));
                int grayDown = (int)(0.299 * Color.red(pixelDown) + 0.587 * Color.green(pixelDown) + 0.114 * Color.blue(pixelDown));
                
                // Calculate gradients
                double gx = grayRight - grayLeft;
                double gy = grayDown - grayUp;
                double gradient = Math.sqrt(gx * gx + gy * gy);
                
                totalGradient += gradient;
                count++;
            }
        }
        
        return count > 0 ? (float)(totalGradient / count) / 255f : 0f;
    }

    private float estimateBackgroundComplexity(Bitmap bitmap, Face primaryFace) {
        if (bitmap == null) return 0f;
        
        // Calculate edge density outside face region
        int width = bitmap.getWidth();
        int height = bitmap.getHeight();
        Rect faceRect = (primaryFace != null) ? primaryFace.getBoundingBox() : new Rect(0, 0, 0, 0);
        
        double totalGradient = 0;
        int count = 0;
        
        // Sample every 20th pixel for performance
        for (int y = 0; y < height; y += 20) {
            for (int x = 0; x < width; x += 20) {
                // Skip face region
                if (faceRect.contains(x, y)) continue;
                
                if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
                    int pixel = bitmap.getPixel(x, y);
                    int pixelRight = bitmap.getPixel(x + 1, y);
                    int pixelDown = bitmap.getPixel(x, y + 1);
                    
                    // Simple gradient calculation
                    int r1 = Color.red(pixel), g1 = Color.green(pixel), b1 = Color.blue(pixel);
                    int r2 = Color.red(pixelRight), g2 = Color.green(pixelRight), b2 = Color.blue(pixelRight);
                    int r3 = Color.red(pixelDown), g3 = Color.green(pixelDown), b3 = Color.blue(pixelDown);
                    
                    double gx = Math.abs(r2 - r1) + Math.abs(g2 - g1) + Math.abs(b2 - b1);
                    double gy = Math.abs(r3 - r1) + Math.abs(g3 - g1) + Math.abs(b3 - b1);
                    
                    totalGradient += Math.sqrt(gx * gx + gy * gy);
                    count++;
                }
            }
        }
        
        return count > 0 ? (float)(totalGradient / count) / (255f * 3f) : 0f;
    }

    private boolean detectSelfie(Bitmap bitmap, Face primaryFace) {
        if (bitmap == null || primaryFace == null) return false;
        
        // Simple heuristics for selfie detection:
        // 1. Face takes up a large portion of the image (selfies tend to have large faces)
        // 2. Face is centered
        // 3. Image aspect ratio suggests mobile phone
        
        Rect faceRect = primaryFace.getBoundingBox();
        float faceArea = faceRect.width() * faceRect.height();
        float imageArea = bitmap.getWidth() * bitmap.getHeight();
        float faceSizeRatio = faceArea / imageArea;
        
        // Selfie indicators
        boolean largeFace = faceSizeRatio > 0.25f; // Face takes up more than 25% of image
        boolean centered = Math.abs(faceRect.centerX() - bitmap.getWidth() / 2f) < bitmap.getWidth() * 0.2f;
        
        float aspectRatio = (float)bitmap.getHeight() / bitmap.getWidth();
        boolean phoneAspectRatio = aspectRatio > 1.2f && aspectRatio < 2.0f; // Typical phone ratios
        
        return largeFace && centered && phoneAspectRatio;
    }

    /**
     * Class to hold memory check results
     */
    private static class MemoryCheckResult {
        public boolean hasSufficientMemory;
        public long availableMemoryMB;
        public long usedMemoryMB;
        public long maxMemoryMB;
        public float memoryUsagePercent;
        public String message;
        
        public MemoryCheckResult(boolean hasSufficientMemory, long availableMemoryMB, long usedMemoryMB, 
                                long maxMemoryMB, float memoryUsagePercent, String message) {
            this.hasSufficientMemory = hasSufficientMemory;
            this.availableMemoryMB = availableMemoryMB;
            this.usedMemoryMB = usedMemoryMB;
            this.maxMemoryMB = maxMemoryMB;
            this.memoryUsagePercent = memoryUsagePercent;
            this.message = message;
        }
    }

    /**
     * Check memory availability before processing batch
     */
    private MemoryCheckResult checkMemoryAvailability() {
        Runtime runtime = Runtime.getRuntime();
        
        long maxMemory = runtime.maxMemory() / (1024 * 1024); // Convert to MB
        long totalMemory = runtime.totalMemory() / (1024 * 1024);
        long freeMemoryInTotal = runtime.freeMemory() / (1024 * 1024);
        
        // Available memory = max heap - used memory
        long usedMemory = totalMemory - freeMemoryInTotal;
        long availableMemory = maxMemory - usedMemory;
        
        float memoryUsagePercent = (float) usedMemory / maxMemory * 100;
        
        // Memory thresholds
        boolean hasSufficientMemory = availableMemory > 100;

        String message = String.format("Memory: %dMB/%dMB used (%.1f%%), %dMB available", 
                                     usedMemory, maxMemory, memoryUsagePercent, availableMemory);
        
        // Adjust sufficient memory check based on usage percentage
        if (memoryUsagePercent > 85) {
            hasSufficientMemory = false;
            message += " - CRITICAL";
        } else if (memoryUsagePercent > 75) {
            hasSufficientMemory = availableMemory > 150; // Need more free memory when getting high
            message += " - WARNING";
        } else {
            message += " - OK";
        }
        
        return new MemoryCheckResult(hasSufficientMemory, availableMemory, usedMemory, 
                                   maxMemory, memoryUsagePercent, message);
    }

    /**
     * Class to hold all photo quality features
     */
    private static class PhotoQualityFeatures {
        public List<Face> faces = new ArrayList<>();
        public Face primaryFace;
        public int faceCount = 0;
        public float faceSizeRatio = 0f;
        public float faceCenteringScore = 0f;
        public Float smileProbability;
        public Float leftEyeOpenProbability;
        public Float rightEyeOpenProbability;
        public float brightness = 0f;
        public float sharpness = 0f;
        public float backgroundComplexity = 0f;
        public boolean isSelfie = false;
        public Bitmap bitmap;
    }
}


