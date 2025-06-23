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
                
                while (cursor.moveToNext()) {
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

                while (cursor.moveToNext()) {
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
        try{
            long startTime = System.currentTimeMillis();
            WritableArray res = Arguments.createArray();
            WritableMap data = Arguments.createMap();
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
            
            // Parallel processing setup
            int numThreads = Math.min(8, Math.max(2, Runtime.getRuntime().availableProcessors()));
            ExecutorService executor = Executors.newFixedThreadPool(numThreads);
            System.out.println(">>compare--Using " + numThreads + " threads for parallel processing");

            try {
                List<CompletableFuture<Void>> futures = new ArrayList<>();

                for (int i = 0; i < imagePaths.size(); i++) {
                    final int index = i;
                    final String matchedImagePath = imagePaths.get(i);

                    CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                        processGalleryImageForEmbeddings(matchedImagePath, providedImagePath, providedFacePath, index);
                    }, executor);

                    futures.add(future);
                }

                // Wait for all parallel processing to complete
                CompletableFuture<Void> allOf = CompletableFuture.allOf(futures.toArray(new CompletableFuture[0]));
                allOf.get(60, TimeUnit.SECONDS); // 60 second timeout

                System.out.println(">>compare--Parallel processing completed for " + imagePaths.size() + " images");

            } catch (Exception e) {
                System.err.println(">>compare--Error in parallel processing: " + e.getMessage());
                e.printStackTrace();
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
                res.pushMap(embeddingsResult);
            }
            providedFaceBitmap.recycle();
            bitmap.recycle();
            mobileFaceNet.removeEmbeddings();
            long endTime = System.currentTimeMillis();
            long timeDifferenceInSec = (endTime - startTime) / 1000;
            data.putArray("data", res);
            data.putString("time", String.valueOf(timeDifferenceInSec));
            data.putString("totalImagesProcessed", String.valueOf(imagePaths.size()));
            data.putString("timeTakenToGetDataFromDbInSec", String.valueOf(timeTakenToGetDataFromDbInSec));
            promise.resolve(data);

        }catch (Exception e){
            System.out.println("new compare error:"+ e.getMessage());
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }
    private void processGalleryImageForEmbeddings(String matchedImagePath, String providedImagePath, String providedFacePath, int index) {
        try {
            long imageProcessingStartTime = System.currentTimeMillis();
            Bitmap matchedImageBitmap = getBitmapFromString(matchedImagePath);
            if (matchedImageBitmap == null) {
                System.out.println(">>compare--Invalid bitmap for image " + index);
                return;
            }

            matchedImageBitmap = enhanceImage(matchedImageBitmap);
            if (matchedImageBitmap == null) {
                System.out.println(">>compare--Failed to enhance image " + index);
                return;
            }

            Pair<Map<String, String>, Bitmap> galleryFaceResponse = detectAndCropFace(matchedImageBitmap);
            
            matchedImageBitmap.recycle();
            
            if (galleryFaceResponse == null) {
                System.out.println(">>compare--no galleryFaceResponse for image " + index);
                return;
            }

            Bitmap matchedFaceBitmap = galleryFaceResponse.second;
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
                matchedFaceBitmap.recycle();
                return;
            }

            synchronized (mobileFaceNet) {
                long timeTakenToProcessEachImageInSec = (System.currentTimeMillis() - imageProcessingStartTime) /1000;
                mobileFaceNet.storeEmbedding("naame btaya to pehchan bura maan jaigi", matchedImagePath, matchedFacePath, providedImagePath, providedFacePath, matchedFaceEmbeddings, timeTakenToProcessEachImageInSec);
            }

            matchedFaceBitmap.recycle();
            System.out.println(">>compare--Successfully processed image " + index);

        } catch (Exception e) {
            System.err.println(">>compare--Error processing gallery image " + index + ": " + e.getMessage());
            e.printStackTrace();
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
}


