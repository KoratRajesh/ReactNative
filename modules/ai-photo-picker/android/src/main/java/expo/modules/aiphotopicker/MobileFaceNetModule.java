package schmooze.modules.aiphotopicker;

import android.content.ContentResolver;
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
import android.provider.OpenableColumns;
import android.util.Base64;
import android.content.res.AssetManager;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;
import android.graphics.Rect;
import android.util.Pair;

import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.Semaphore;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import com.google.android.gms.tasks.Tasks;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import java.io.File;
import expo.modules.kotlin.Promise;
import io.objectbox.query.ObjectWithScore;
import schmooze.modules.aiphotopicker.ObjectBox;

// Producer-Consumer Architecture Imports
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicBoolean;

import java.security.MessageDigest;
import android.media.ExifInterface;
import android.graphics.Matrix;
import android.content.ContentUris;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.MediaStore;
import java.io.IOException;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

// @ReactModule(name = MobileFaceNetModule.NAME)
public class MobileFaceNetModule {
    // public static final String NAME = "MobileFaceNet";
    private final double THERSHOLD = 0.35;
    private MobileFaceNet mobileFaceNet;
    private int previouslySavedImages = 0;
    private int newlySavedImages = 0;
    private Context context;
    private static MobileFaceNetPool mobileFaceNetPool;
    private static FaceDetectorPool detectorPool;

    private static int POOL_SIZE = Math.min(4, Math.max(2, Runtime.getRuntime().availableProcessors() / 2));
    static {
        detectorPool = new FaceDetectorPool(POOL_SIZE);
    }

    // Producer-Consumer Architecture Data Structures
    public static class ImageProcessingTask {
        public final String imagePath;
        public final int index;
        public final long processTimestamp;
        public final long photoTimestamp;

        public ImageProcessingTask(String imagePath, int index, long photoTimestamp) {
            this.imagePath = imagePath;
            this.index = index;
            this.processTimestamp = System.currentTimeMillis();
            this.photoTimestamp = photoTimestamp;
        }
    }

    // Wrapper class to hold face detection results
    public static class FaceDetectionResult {
        public final Bitmap croppedFaceBitmap;
        public final Face selectedFace;
        public final List<Face> allFaces;

        public FaceDetectionResult(Bitmap croppedFaceBitmap, Face selectedFace, List<Face> allFaces) {
            this.croppedFaceBitmap = croppedFaceBitmap;
            this.selectedFace = selectedFace;
            this.allFaces = allFaces;
        }
    }

    public static class ProcessingResult {
        public final String imagePath;
        public final int index;
        public final float[] embeddings;
        public final String facePath;
        public final long processingTime;
        public final boolean success;
        public final String error;
        public final float similarityScore;
        public final long photoTimestamp;
        public final float datingRankScore; // Dating app photo ranking score

        public ProcessingResult(String imagePath, int index, float[] embeddings, String facePath,
                long processingTime, boolean success, String error, float similarityScore, long photoTimestamp,
                float datingRankScore) {
            this.imagePath = imagePath;
            this.index = index;
            this.embeddings = embeddings;
            this.facePath = facePath;
            this.processingTime = processingTime;
            this.success = success;
            this.error = error;
            this.similarityScore = similarityScore;
            this.photoTimestamp = photoTimestamp;
            this.datingRankScore = datingRankScore;
        }
    }

    public static class ProgressTracker {
        private final AtomicInteger totalProcessed = new AtomicInteger(0);
        private final AtomicInteger successfulProcessed = new AtomicInteger(0);
        private final AtomicInteger failedProcessed = new AtomicInteger(0);
        private final int totalImages;
        private final long startTime;
        private final List<ProcessingResult> processedResults = new ArrayList<>();
        private final Object resultsLock = new Object();
        private long lastEmittedEventTimestamp = 0;

        public ProgressTracker(int totalImages) {
            this.totalImages = totalImages;
            this.startTime = System.currentTimeMillis();
        }

        public void incrementProcessed(boolean success) {
            totalProcessed.incrementAndGet();
            if (success) {
                successfulProcessed.incrementAndGet();
            } else {
                failedProcessed.incrementAndGet();
            }
        }

        public void addProcessedResult(ProcessingResult result) {
            synchronized (resultsLock) {
                processedResults.add(result);
            }
        }

        public List<ProcessingResult> getProcessedResults() {
            synchronized (resultsLock) {
                return new ArrayList<>(processedResults);
            }
        }

        public boolean shouldEmitProgress(int previouslySavedImages, int newlySavedImages) {
            long fifteenSecsInMs = 15000;
            long currentTimeInMs = System.currentTimeMillis();
            boolean shouldEmit = Math.abs(previouslySavedImages - newlySavedImages) >= 4;
            // && currentTimeInMs - lastEmittedEventTimestamp >= fifteenSecsInMs;
            if (shouldEmit) {
                lastEmittedEventTimestamp = currentTimeInMs;
            }
            return shouldEmit;
        }

        public double getProgressPercent() {
            return (double) totalProcessed.get() / totalImages * 100;
        }

        public long getElapsedTime() {
            return System.currentTimeMillis() - startTime;
        }

        public int getRemainingImages() {
            return totalImages - totalProcessed.get();
        }

        public int getTotalProcessed() {
            return totalProcessed.get();
        }

        public int getSuccessfulProcessed() {
            return successfulProcessed.get();
        }

        public int getFailedProcessed() {
            return failedProcessed.get();
        }

        public int getTotalImages() {
            return totalImages;
        }
    }

    public static class ProcessingConfig {
        public final int taskQueueSize;
        public final int resultQueueSize;
        public final int numProducers;
        public final int numConsumers;
        public final int numEmbeddingWorkers;
        public final int batchSize;
        public final long taskTimeoutMs;
        public final long resultTimeoutMs;

        public ProcessingConfig() {
            int cores = Runtime.getRuntime().availableProcessors();
            long availableMemoryMB = Runtime.getRuntime().maxMemory() / (1024 * 1024);

            // Optimize queue sizes based on available memory and cores
            this.taskQueueSize = Math.max(500, Math.min(2000, (int) (availableMemoryMB / 4)));
            this.resultQueueSize = Math.max(1000, Math.min(4000, (int) (availableMemoryMB / 2)));

            // Scale producers and consumers more aggressively with core count
            this.numProducers = Math.min(8, Math.max(2, cores / 2));
            this.numConsumers = Math.min(12, Math.max(4, cores * 2)); // Increased significantly for I/O bound work
            this.numEmbeddingWorkers = Math.min(4, Math.max(2, cores / 2)); // Multiple embedding workers with pooling

            // Batch processing for efficiency
            this.batchSize = Math.max(10, Math.min(50, cores * 5));

            this.taskTimeoutMs = 10000; // Increased timeout for stability
            this.resultTimeoutMs = 5000;

            System.out.println(">>ProcessingConfig-- Cores: " + cores + ", Memory: " + availableMemoryMB + "MB");
            System.out.println(">>ProcessingConfig-- Producers: " + numProducers + ", Consumers: " + numConsumers +
                    ", EmbeddingWorkers: " + numEmbeddingWorkers + ", BatchSize: " + batchSize);
        }
    }

    // Singleton FaceDetector with optimized settings
    private static FaceDetector faceDetector;
    private static final Object faceDetectorLock = new Object();

    private static FaceDetector getFaceDetector() {
        if (faceDetector == null) {
            synchronized (faceDetectorLock) {
                if (faceDetector == null) {
                    FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                            .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_FAST) // Faster processing
                            .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL) // Enable all landmarks
                            .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL) // Enable smile
                                                                                                // detection
                            .setMinFaceSize(0.15f) // Increased minimum face size
                            .build();
                    faceDetector = FaceDetection.getClient(options);
                }
            }
        }
        return faceDetector;
    }

    // Cleanup method for face detector
    public static void cleanupFaceDetector() {
        synchronized (faceDetectorLock) {
            if (faceDetector != null) {
                faceDetector.close();
                faceDetector = null;
            }
        }
    }

    public MobileFaceNetModule(AssetManager assetManager, Context context) {
        // super(reactContext);
        try {
            System.out.println(">>MobileFaceNetModule constructor started");

            // Initialize ObjectBox before creating MobileFaceNet (only if not already
            // initialized)
            if (ObjectBox.get() == null) {
                System.out.println(">>Initializing ObjectBox with context: " + context);
                try {
                    ObjectBox.init(context);
                    System.out.println(">>ObjectBox initialized successfully: " + ObjectBox.get());
                } catch (Exception objectBoxException) {
                    System.err.println(">>ObjectBox initialization failed: " + objectBoxException.getMessage());
                    objectBoxException.printStackTrace();

                    // If initialization fails due to schema mismatch, try clearing the database
                    if (objectBoxException.getMessage().contains("does not match existing UID")) {
                        System.out.println(">>Detected schema mismatch, clearing ObjectBox database...");
                        try {
                            clearObjectBoxDatabase(context);
                            ObjectBox.init(context);
                            System.out.println(">>ObjectBox re-initialized successfully after clearing database");
                        } catch (Exception retryException) {
                            System.err.println(">>Failed to re-initialize ObjectBox after clearing: "
                                    + retryException.getMessage());
                            throw retryException;
                        }
                    } else {
                        throw objectBoxException;
                    }
                }
            } else {
                System.out.println(">>ObjectBox already initialized: " + ObjectBox.get());
            }

            System.out.println(">>Creating MobileFaceNet with context: " + context);
            try {
                mobileFaceNet = new MobileFaceNet(context);
                mobileFaceNetPool = new MobileFaceNetPool(context, POOL_SIZE);

                System.out.println(">>MobileFaceNet created successfully: " + mobileFaceNet);
            } catch (IOException ioException) {
                System.err.println(">>MobileFaceNet creation failed (IOException): " + ioException.getMessage());
                ioException.printStackTrace();
                throw ioException;
            } catch (Exception mobileFaceNetException) {
                System.err
                        .println(">>MobileFaceNet creation failed (Exception): " + mobileFaceNetException.getMessage());
                mobileFaceNetException.printStackTrace();
                throw mobileFaceNetException;
            }

            this.context = context;

            System.out.println(">>MobileFaceNetModule constructor completed successfully");

        } catch (IOException e) {
            System.err.println(">>MobileFaceNetModule initialization failed (IOException): " + e.getMessage());
            System.err.println(">>This is usually due to missing or corrupted model file (facenet_512.tflite)");
            e.printStackTrace();
            mobileFaceNet = null; // Ensure it's null for proper error handling
        } catch (Exception e) {
            System.err.println(">>MobileFaceNetModule initialization failed (Exception): " + e.getMessage());
            System.err.println(">>Check ObjectBox dependencies and model file existence");
            e.printStackTrace();
            mobileFaceNet = null; // Ensure it's null for proper error handling
        }
    }

    /**
     * Clear the ObjectBox database to resolve schema conflicts
     */
    private void clearObjectBoxDatabase(Context context) {
        try {
            // Close existing ObjectBox instance if it exists
            if (ObjectBox.get() != null) {
                ObjectBox.get().close();
            }

            // Delete the ObjectBox database files
            File dbDir = new File(context.getFilesDir(), "objectbox");
            if (dbDir.exists()) {
                deleteDirectory(dbDir);
                System.out.println(">>ObjectBox database directory cleared: " + dbDir.getAbsolutePath());
            }

            // Also try to delete from external files dir
            File externalDbDir = new File(context.getExternalFilesDir(null), "objectbox");
            if (externalDbDir.exists()) {
                deleteDirectory(externalDbDir);
                System.out
                        .println(">>External ObjectBox database directory cleared: " + externalDbDir.getAbsolutePath());
            }

        } catch (Exception e) {
            System.err.println(">>Error clearing ObjectBox database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public static class FaceDetectorPool {
        private final BlockingQueue<FaceDetector> pool;
        private final List<FaceDetector> all;
        private final Semaphore permits;

        public FaceDetectorPool(int size) {
            pool = new LinkedBlockingQueue<>();
            all = new ArrayList<>();
            permits = new Semaphore(size);
            FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                    .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_FAST)
                    .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL) // Enable all landmarks
                    .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL) // Enable smile detection
                    .setMinFaceSize(0.15f)
                    .build();
            for (int i = 0; i < size; i++) {
                FaceDetector det = FaceDetection.getClient(options);
                pool.offer(det);
                all.add(det);
            }
            System.out.println("[FaceDetectorPool] Created pool size: " + size);
        }

        public FaceDetector acquire() throws InterruptedException {
            permits.acquire();
            return pool.take();
        }

        public void release(FaceDetector det) {
            pool.offer(det);
            permits.release();
        }

        public void close() {
            for (FaceDetector d : all)
                d.close();
            all.clear();
            pool.clear();
        }
    }

    /**
     * Recursively delete a directory and its contents
     */
    private void deleteDirectory(File dir) {
        if (dir.exists()) {
            File[] files = dir.listFiles();
            if (files != null) {
                for (File file : files) {
                    if (file.isDirectory()) {
                        deleteDirectory(file);
                    } else {
                        boolean deleted = file.delete();
                        if (!deleted) {
                            System.err.println(">>Failed to delete file: " + file.getAbsolutePath());
                        }
                    }
                }
            }
            boolean deleted = dir.delete();
            if (!deleted) {
                System.err.println(">>Failed to delete directory: " + dir.getAbsolutePath());
            }
        }
    }

    private void emitProgressEvent(String eventName, WritableMap data) {
        try {
            System.out.println(">>emitProgressEvent--" + eventName + ": " + data.toString());

            if (progressCallback != null) {
                progressCallback.onProgress(eventName, data);
                System.out.println(data);
            }

        } catch (Exception e) {
            System.err.println(">>emitProgressEvent--Error emitting progress event: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public static class ImagePathWithTimestamp {
        public final String imagePath;
        public final long timestamp;

        public ImagePathWithTimestamp(String imagePath, long timestamp) {
            this.imagePath = imagePath;
            this.timestamp = timestamp;
        }
    }

    public List<ImagePathWithTimestamp> getTopImagePaths(Context context) {
        List<ImagePathWithTimestamp> imagePaths = new ArrayList<>();
        Set<String> processedPaths = new HashSet<>();
        int MAX_IMAGES = 10000;
        String[] projection = {
                MediaStore.Images.Media._ID,
                MediaStore.Images.Media.DATA,
                MediaStore.Images.Media.MIME_TYPE,
                MediaStore.Images.Media.DATE_TAKEN,
                MediaStore.Images.Media.DATE_MODIFIED
        };

        String selection = MediaStore.Images.Media.MIME_TYPE + " IN (?, ?, ?, ?, ?)";
        String[] selectionArgs = {
                "image/jpeg",
                "image/jpg",
                "image/png",
                "image/webp",
                "image/heic"
        };

        String sortOrder = MediaStore.Images.Media.DATE_ADDED + " DESC";

        int totalCount = 0;
        int skippedCount = 0;

        // Query both external and internal storage
        Uri[] collections = {
                MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                MediaStore.Images.Media.INTERNAL_CONTENT_URI
        };

        for (Uri collection : collections) {
            System.out.println(
                    "Scanning " + (collection == MediaStore.Images.Media.EXTERNAL_CONTENT_URI ? "external" : "internal")
                            + " storage...");
            try (Cursor cursor = context.getContentResolver().query(collection, projection, selection,
                    selectionArgs, sortOrder)) {
                if (cursor != null) {
                    int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                    int dataColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA);
                    int dateTakenColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_TAKEN);
                    int dateModifiedColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_MODIFIED);

                    while (cursor.moveToNext() && totalCount < MAX_IMAGES) {
                        long id = cursor.getLong(idColumn);
                        String filePath = cursor.getString(dataColumn);
                        Uri uri = ContentUris.withAppendedId(collection, id);

                        // Deduplicate based on file path
                        if (processedPaths.contains(filePath)) {
                            System.out.println("Skipping duplicate path: " + filePath);
                            skippedCount++;
                            continue;
                        }
                        processedPaths.add(filePath);

                        if (shouldSkipImage(filePath)) {
                            skippedCount++;
                            continue;
                        }

                        if (!isValidImageFile(filePath)) {
                            skippedCount++;
                            continue;
                        }

                        // Get timestamp - prefer EXIF, then DATE_TAKEN, then DATE_MODIFIED
                        long timestamp = 0;
                        if (dateTakenColumn >= 0 && !cursor.isNull(dateTakenColumn)) {
                            timestamp = cursor.getLong(dateTakenColumn);
                            System.out.println("Using DATE_TAKEN for " + filePath + ": " + timestamp);
                        }
                        if (timestamp == 0 && dateModifiedColumn >= 0 && !cursor.isNull(dateModifiedColumn)) {
                            timestamp = cursor.getLong(dateModifiedColumn) * 1000; // Convert to milliseconds
                            System.out.println("Using DATE_MODIFIED for " + filePath + ": " + timestamp);
                        }

                        if (timestamp == 0) {
                            System.out.println(">>timestamp 0" + uri.toString() + filePath);
                        }

                        imagePaths.add(new ImagePathWithTimestamp(uri.toString(), timestamp));
                        totalCount++;
                    }
                }
            } catch (Exception e) {
                System.out.println("Error reading images from " + collection + ": " + e.getMessage());
            }
        }

        System.out.println("Total loaded " + totalCount + " images, skipped " + skippedCount
                + " unwanted images, total: " + (totalCount + skippedCount) + " images");
        System.out.println(">>sizeBefore" + imagePaths.size());

        Set<String> processedImagePaths = new HashSet<>();
        try {
            if (mobileFaceNet != null && mobileFaceNet.embeddingsBox != null) {
                List<ImageEmbeddingsObjectBox> allEmbeddings = mobileFaceNet.embeddingsBox.getAll();
                for (ImageEmbeddingsObjectBox embedding : allEmbeddings) {
                    processedImagePaths.add(embedding.galleryImagePath);
                }
                System.out.println(">>Found " + processedImagePaths.size() + " already processed images in ObjectBox");
            }
        } catch (Exception e) {
            System.err.println(">>Error getting processed images from ObjectBox: " + e.getMessage());
            e.printStackTrace();
        }

        List<ImagePathWithTimestamp> filteredImagePaths = new ArrayList<>();
        int alreadyProcessedCount = 0;
        for (ImagePathWithTimestamp img : imagePaths) {
            if (!processedImagePaths.contains(img.imagePath)) {
                filteredImagePaths.add(img);
            } else {
                alreadyProcessedCount++;
            }
        }
        System.out.println(">>sizeAfter" + filteredImagePaths.size() + ", already processed: " + alreadyProcessedCount);

        // Sort by timestamp in descending order
        filteredImagePaths.sort((img1, img2) -> Long.compare(img2.timestamp, img1.timestamp));
        return filteredImagePaths;
    }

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

        return lowerPath.contains("screen")
                && (lowerPath.contains("shot") || lowerPath.contains("record") || lowerPath.contains("snap"));
    }

    private static boolean isWhatsAppMediaPath(String lowerPath) {
        return false;
        // return lowerPath.contains("whatsapp");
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

        colorMatrix.set(new float[] {
                contrast, 0, 0, 0, brightness,
                0, contrast, 0, 0, brightness,
                0, 0, contrast, 0, brightness,
                0, 0, 0, 1, 0
        });

        paint.setColorFilter(new ColorMatrixColorFilter(colorMatrix));
        canvas.drawBitmap(original, 0, 0, paint);

        return enhanced;

    }

    // Interface for progress callbacks
    public interface ProgressCallback {
        void onProgress(String eventName, WritableMap data);
    }

    private ProgressCallback progressCallback;

    public void setProgressCallback(ProgressCallback callback) {
        this.progressCallback = callback;
    }

    public void isFaceAvailable(String providedImagePath, Promise promise) {
        try {
            if (providedImagePath.startsWith("/file:/")) {
                providedImagePath = providedImagePath.replace("/file:/", "file://");
            }
            Bitmap bitmap = getBitmapFromString(providedImagePath);
            if (bitmap == null) {
                promise.resolve(false);
                return;
            }
            FaceDetectionResult providedFaceBitmap = detectAndCropFace(bitmap);
            if (providedFaceBitmap == null || providedFaceBitmap.croppedFaceBitmap == null) {
                System.out.println(">>isFaceAvailable--No face detected in the provided image");
                promise.resolve(false);
                return;
            }
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("FACE_NOT_DETECTED", "failed to detect face", null);
        }
    }

    private WritableMap sendEventIfCacheAvailable(float[] providedFaceEmbeddings) {
        WritableMap data = Arguments.createMap();
        WritableArray res = Arguments.createArray();
        try {
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> temp = mobileFaceNet
                    .getStoredEmbeddings(providedFaceEmbeddings, THERSHOLD);

            if (temp != null) {
                for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                    WritableMap embeddingsResult = Arguments.createMap();

                    ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                    double score = objectWithScore.getScore();

                    embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                    embeddingsResult.putString("score", String.valueOf(score));
                    embeddingsResult.putString("timeTakenToProcessEachImageInSec",
                            String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                    embeddingsResult.putString("photoTimestamp",
                            String.valueOf(imageEmbeddingsObjectBox.photoTimestamp));
                    embeddingsResult.putString("datingRankScore",
                            String.valueOf(imageEmbeddingsObjectBox.datingRankScore));
                    // embeddingsResult.putMap("photoQuality", Arguments.createMap()); //
                    // Placeholder

                    res.pushMap(embeddingsResult);
                }
            }
        } catch (Exception e) {
            System.err.println("Error getting stored embeddings for progress: " + e.getMessage());
        }

        WritableMap dataMap = Arguments.createMap();
        dataMap.putArray("results", res);
        data.putMap("data", dataMap);
        return data;
    }

    // @ReactMethod
    public void compare(String providedImagePath, Promise promise) {
        if (mobileFaceNet == null) {
            promise.reject("MODEL_NOT_INITIALIZED",
                    "MobileFaceNet model failed to initialize. Please check logs for initialization errors.", null);
            return;
        }
        previouslySavedImages = 0;
        newlySavedImages = 0;
        if (providedImagePath.startsWith("/file:/")) {
            providedImagePath = providedImagePath.replace("/file:/", "file://");
        }
        // mobileFaceNet.removeEmbeddings();

        try {
            long startTime = System.currentTimeMillis();

            // Process input image first
            Bitmap bitmap = getBitmapFromString(providedImagePath);
            if (bitmap == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode first bitmap from string", null);
                return;
            }

            FaceDetectionResult faceDetectionResult = detectAndCropFace(bitmap);
            if (faceDetectionResult == null || faceDetectionResult.croppedFaceBitmap == null) {
                throw new IllegalArgumentException("Could not detect face in provided image");
            }
            Bitmap providedFaceBitmap = faceDetectionResult.croppedFaceBitmap;
            providedFaceBitmap = enhanceImage(providedFaceBitmap);

            if (providedFaceBitmap == null) {
                promise.reject("FACE_NOT_FOUND", "No face detected in the provided image", null);
                return;
            }

            if (mobileFaceNet == null) {
                promise.reject("MODEL_NOT_LOADED", "MobileFaceNet model not loaded", null);
                return;
            }

            System.out.println(">>compare--Face detected in input image. Processing gallery images...");
            float[] providedFaceEmbeddings = mobileFaceNet.getEmbeddings(providedFaceBitmap);
            if (providedFaceEmbeddings.length == 0) {
                promise.reject("EMPTY_EMBEDDINGS", "got empty embeddings provided image", null);
                return;
            }

            // Get gallery images
            long galleryScanStartTime = System.currentTimeMillis();
            List<ImagePathWithTimestamp> imagePaths = getTopImagePaths(context);
            double timeTakenToScanGalleryInSec = (double) (System.currentTimeMillis() - galleryScanStartTime) / 1000;

            if (imagePaths == null) {
                promise.reject("GALLERY_SCAN_ERROR", "Failed to scan gallery images", null);
                return;
            }

            System.out.println(">>compare--Found " + imagePaths.size() + " gallery images");

            // Initialize producer-consumer architecture
            ProcessingConfig config = new ProcessingConfig();
            ProgressTracker progressTracker = new ProgressTracker(imagePaths.size());

            // Setup high-capacity queues with efficient implementation
            BlockingQueue<ImageProcessingTask> taskQueue = new LinkedBlockingQueue<>(config.taskQueueSize);
            BlockingQueue<ProcessingResult> resultQueue = new LinkedBlockingQueue<>(config.resultQueueSize);

            // Setup batch queue for efficient database operations
            BlockingQueue<List<ProcessingResult>> batchResultQueue = new LinkedBlockingQueue<>(
                    config.resultQueueSize / config.batchSize);

            // Setup optimized thread pools with proper naming and error handling
            ThreadFactory producerThreadFactory = r -> {
                Thread t = new Thread(r, "Producer-" + System.currentTimeMillis());
                t.setDaemon(false);
                t.setUncaughtExceptionHandler(
                        (thread, ex) -> System.err.println("Producer thread error: " + ex.getMessage()));
                return t;
            };

            ThreadFactory consumerThreadFactory = r -> {
                Thread t = new Thread(r, "Consumer-" + System.currentTimeMillis());
                t.setDaemon(false);
                t.setUncaughtExceptionHandler(
                        (thread, ex) -> System.err.println("Consumer thread error: " + ex.getMessage()));
                return t;
            };

            ThreadFactory embeddingThreadFactory = r -> {
                Thread t = new Thread(r, "Embedding-" + System.currentTimeMillis());
                t.setDaemon(false);
                t.setUncaughtExceptionHandler(
                        (thread, ex) -> System.err.println("Embedding thread error: " + ex.getMessage()));
                return t;
            };

            ExecutorService producerExecutor = Executors.newFixedThreadPool(config.numProducers, producerThreadFactory);
            ExecutorService consumerExecutor = Executors.newFixedThreadPool(config.numConsumers, consumerThreadFactory);
            ExecutorService embeddingExecutor = Executors.newFixedThreadPool(config.numEmbeddingWorkers,
                    embeddingThreadFactory);

            // Emit initial progress event data might be available in cache
            WritableMap initialProgressData = sendEventIfCacheAvailable(providedFaceEmbeddings);
            emitProgressEvent("FaceComparisonProgress", initialProgressData);

            try {
                // Start producers with improved error handling
                List<CompletableFuture<Void>> producerFutures = startOptimizedProducers(
                        imagePaths, taskQueue, config);
                CompletableFuture<Void> allProducersDone = CompletableFuture
                        .allOf(producerFutures.toArray(new CompletableFuture[0]))
                        .exceptionally(throwable -> {
                            System.err.println("Producer error: " + throwable.getMessage());
                            return null;
                        });

                // Start consumers with batch processing
                List<CompletableFuture<Void>> consumerFutures = startOptimizedConsumers(
                        taskQueue, resultQueue, consumerExecutor, embeddingExecutor, progressTracker, config,
                        providedFaceEmbeddings);
                CompletableFuture<Void> allConsumersDone = CompletableFuture
                        .allOf(consumerFutures.toArray(new CompletableFuture[0]))
                        .exceptionally(throwable -> {
                            System.err.println("Consumer error: " + throwable.getMessage());
                            return null;
                        });

                // Start batch result processor for efficient database operations
                CompletableFuture<Void> resultBatcherFuture = startResultBatcher(
                        resultQueue, batchResultQueue, config);

                CompletableFuture<Void> resultProcessorFuture = startBatchResultProcessor(
                        batchResultQueue, progressTracker, providedFaceEmbeddings, config);

                // Improved shutdown coordination with timeouts and retries
                allProducersDone.thenRun(() -> {
                    System.out.println(">> All producers finished. Sending poison pills to consumers.");
                    try {
                        for (int i = 0; i < config.numConsumers; i++) {
                            boolean offered = taskQueue.offer(new ImageProcessingTask(null, -1, -1), 5,
                                    TimeUnit.SECONDS);
                            if (!offered) {
                                System.err.println("Failed to offer poison pill to consumer " + i);
                            }
                        }
                    } catch (InterruptedException e) {
                        System.err.println("Interrupted while sending poison pills to consumers");
                        Thread.currentThread().interrupt();
                    }
                });

                allConsumersDone.thenRun(() -> {
                    System.out.println(">> All consumers finished. Sending poison pill to result batcher.");
                    try {
                        boolean offered = resultQueue.offer(
                                new ProcessingResult(null, -1, null, null, 0, false, "POISON_PILL", 0, 0, 0.0f), 5,
                                TimeUnit.SECONDS);
                        if (!offered) {
                            System.err.println("Failed to offer poison pill to result batcher");
                        }
                    } catch (InterruptedException e) {
                        System.err.println("Interrupted while sending poison pill to result batcher");
                        Thread.currentThread().interrupt();
                    }
                });

                // Wait for completion with proper timeout handling
                try {
                    CompletableFuture.allOf(resultProcessorFuture, resultBatcherFuture)
                            .get(900, TimeUnit.SECONDS); // Increased timeout for large datasets

                    System.out.println(
                            ">>compare--All processing completed successfully for " + imagePaths.size() + " images");
                    System.out.println(">>compare--Processed: " + progressTracker.getTotalProcessed() +
                            ", Successful: " + progressTracker.getSuccessfulProcessed() +
                            ", Failed: " + progressTracker.getFailedProcessed());

                } catch (TimeoutException e) {
                    System.err.println(">>compare--Processing timed out, but continuing with partial results");
                } catch (ExecutionException e) {
                    System.err.println(">>compare--Processing execution error: " + e.getCause().getMessage());
                    throw e.getCause();
                }

            } catch (Throwable e) {
                System.err.println(">>compare--Critical error in producer-consumer processing: " + e.getMessage());
                e.printStackTrace();

                // Emit error event but continue to return partial results
                WritableMap errorData = Arguments.createMap();
                errorData.putString("status", "partial_error");
                errorData.putString("error", "Processing error: " + e.getMessage());
                errorData.putInt("processedCount", progressTracker.getTotalProcessed());
                emitProgressEvent("FaceComparisonError", errorData);

            } finally {
                // Enhanced shutdown with proper cleanup
                shutdownExecutorsGracefully(producerExecutor, consumerExecutor, embeddingExecutor);
            }

            // Get final results
            long gettingDataFromDb = System.currentTimeMillis();
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> temp = mobileFaceNet
                    .getStoredEmbeddings(providedFaceEmbeddings, THERSHOLD);
            long gotDataFromDb = System.currentTimeMillis();
            long timeToGetDataFromDb = gotDataFromDb - gettingDataFromDb;
            double timeTakenToGetDataFromDbInSec = (double) timeToGetDataFromDb / 1000;

            if (temp == null || temp.isEmpty()) {
                System.out.println(">>compare--no embeddings found in store");
                WritableMap data = Arguments.createMap();
                WritableArray res = Arguments.createArray();
                data.putArray("data", res);
                promise.resolve(data);
                return;
            }

            // Build response
            WritableArray res = Arguments.createArray();
            WritableMap data = Arguments.createMap();

            for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                WritableMap embeddingsResult = Arguments.createMap();

                ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                double score = objectWithScore.getScore();

                embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                embeddingsResult.putString("score", String.valueOf(score));
                embeddingsResult.putString("timeTakenToProcessEachImageInSec",
                        String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                embeddingsResult.putString("photoTimestamp", String.valueOf(imageEmbeddingsObjectBox.photoTimestamp));
                embeddingsResult.putString("datingRankScore", String.valueOf(imageEmbeddingsObjectBox.datingRankScore));
                // embeddingsResult.putMap("photoQuality", Arguments.createMap()); //
                // Placeholder

                res.pushMap(embeddingsResult);
            }

            // Cleanup
            providedFaceBitmap.recycle();
            bitmap.recycle();
            // mobileFaceNet.removeEmbeddings();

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
            data.putString("timeTakenToScanGalleryInSec", String.valueOf(timeTakenToScanGalleryInSec));

            // Add producer-consumer specific metrics
            data.putInt("successfulProcessed", progressTracker.getSuccessfulProcessed());
            data.putInt("failedProcessed", progressTracker.getFailedProcessed());
            // data.putLong("totalProcessingTimeMs", progressTracker.getElapsedTime());
            promise.resolve(data);

        } catch (Exception e) {
            System.out.println("new compare error:" + e.getMessage());

            // Emit error event
            WritableMap errorData = Arguments.createMap();
            errorData.putString("status", "error");
            errorData.putString("error", e.getMessage());
            emitProgressEvent("FaceComparisonError", errorData);
            promise.reject("COMPARISON_ERROR", e.getMessage(), e);
        }
    }

    // Optimized Producer: Generates tasks with batching and better error handling
    private List<CompletableFuture<Void>> startOptimizedProducers(
            List<ImagePathWithTimestamp> imagePaths,
            BlockingQueue<ImageProcessingTask> taskQueue,
            ProcessingConfig config) {

        List<CompletableFuture<Void>> futures = new ArrayList<>();
        int chunkSize = Math.max(1, imagePaths.size() / config.numProducers);

        for (int i = 0; i < config.numProducers; i++) {
            final int producerId = i;
            final int startIndex = i * chunkSize;
            final int endIndex = (i == config.numProducers - 1) ? imagePaths.size() : (i + 1) * chunkSize;

            CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                int tasksProduced = 0;
                try {
                    System.out.println(
                            "Producer " + producerId + " starting, processing " + (endIndex - startIndex) + " images");

                    for (int j = startIndex; j < endIndex; j++) {
                        ImagePathWithTimestamp imagePathWithTimestamp = imagePaths.get(j);
                        ImageProcessingTask task = new ImageProcessingTask(
                                imagePathWithTimestamp.imagePath, j, imagePathWithTimestamp.timestamp);

                        // Use offer with timeout to prevent infinite blocking
                        boolean offered = taskQueue.offer(task, config.taskTimeoutMs, TimeUnit.MILLISECONDS);
                        if (!offered) {
                            System.err.println("Producer " + producerId + " failed to queue task for image " + j);
                            continue;
                        }
                        tasksProduced++;

                        // Yield occasionally to prevent monopolizing CPU
                        if (tasksProduced % 50 == 0) {
                            Thread.yield();
                        }
                    }
                    System.out.println(
                            "Producer " + producerId + " completed successfully, produced " + tasksProduced + " tasks");
                } catch (InterruptedException e) {
                    System.err.println(
                            "Producer " + producerId + " interrupted after producing " + tasksProduced + " tasks");
                    Thread.currentThread().interrupt();
                } catch (Exception e) {
                    System.err.println("Producer " + producerId + " failed with error: " + e.getMessage());
                    e.printStackTrace();
                }
            });
            futures.add(future);
        }

        return futures;
    }

    // Optimized Consumer: Processes tasks with better concurrency and error
    // handling
    private List<CompletableFuture<Void>> startOptimizedConsumers(
            BlockingQueue<ImageProcessingTask> taskQueue,
            BlockingQueue<ProcessingResult> resultQueue,
            ExecutorService consumerExecutor,
            ExecutorService embeddingExecutor,
            ProgressTracker progressTracker,
            ProcessingConfig config,
            float[] providedFaceEmbeddings) {

        List<CompletableFuture<Void>> futures = new ArrayList<>();

        for (int i = 0; i < config.numConsumers; i++) {
            final int consumerId = i;
            CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                int tasksProcessed = 0;
                int successfullyProcessed = 0;

                try {
                    System.out.println("Consumer " + consumerId + " starting");

                    while (true) {
                        ImageProcessingTask task;
                        try {
                            // Use poll with timeout instead of blocking take for better responsiveness
                            task = taskQueue.poll(config.taskTimeoutMs, TimeUnit.MILLISECONDS);
                            if (task == null) {
                                // Timeout occurred, check if we should continue
                                continue;
                            }
                        } catch (InterruptedException e) {
                            System.err.println("Consumer " + consumerId + " interrupted while waiting for task");
                            Thread.currentThread().interrupt();
                            break;
                        }

                        // Check for poison pill
                        if (task.imagePath == null) {
                            System.out.println("Consumer " + consumerId + " received poison pill, exiting");
                            break;
                        }

                        // Process the task with improved error isolation
                        ProcessingResult result;
                        try {
                            result = processOptimizedImageTask(task, embeddingExecutor, providedFaceEmbeddings,
                                    consumerId);
                            tasksProcessed++;
                            if (result.success) {
                                successfullyProcessed++;
                            }
                        } catch (Exception e) {
                            System.err.println("Consumer " + consumerId + " error processing task " + task.index + ": "
                                    + e.getMessage());
                            result = new ProcessingResult(task.imagePath, task.index, null, null,
                                    0, false, "Processing error: " + e.getMessage(), 0.0f, task.photoTimestamp, 0.0f);
                            tasksProcessed++;
                        }

                        // Non-blocking result queue with timeout
                        try {
                            boolean offered = resultQueue.offer(result, config.resultTimeoutMs, TimeUnit.MILLISECONDS);
                            if (!offered) {
                                System.err.println(
                                        "Consumer " + consumerId + " failed to queue result for task " + task.index);
                            }
                        } catch (InterruptedException e) {
                            System.err.println("Consumer " + consumerId + " interrupted while queueing result");
                            Thread.currentThread().interrupt();
                            break;
                        }

                        // Update progress tracking atomically
                        progressTracker.incrementProcessed(result.success);
                        if (result.success) {
                            progressTracker.addProcessedResult(result);
                        }

                        // Yield periodically for better resource sharing
                        if (tasksProcessed % 10 == 0) {
                            Thread.yield();
                        }
                    }

                    System.out.println("Consumer " + consumerId + " completed. Processed: " + tasksProcessed +
                            ", Successful: " + successfullyProcessed);

                } catch (Exception e) {
                    System.err.println("Consumer " + consumerId + " critical error: " + e.getMessage());
                    e.printStackTrace();
                }
            }, consumerExecutor);
            futures.add(future);
        }

        return futures;
    }

    // Result Processor: Handles embedding storage and final processing
    private CompletableFuture<Void> startResultProcessor(
            BlockingQueue<ProcessingResult> resultQueue,
            ExecutorService embeddingExecutor,
            ProgressTracker progressTracker,
            float[] providedFaceEmbeddings,
            ProcessingConfig config) {

        return CompletableFuture.runAsync(() -> {
            try {
                while (true) {
                    ProcessingResult result;
                    try {
                        result = resultQueue.take();
                    } catch (InterruptedException e) {
                        System.err.println("Result processor interrupted while waiting for a result.");
                        Thread.currentThread().interrupt();
                        break;
                    }

                    // Check for poison pill
                    if ("POISON_PILL".equals(result.error)) {
                        break; // Exit loop
                    }

                    if (result.success && result.embeddings != null) {
                        System.out.println(">>Processing successful for image: " + result.imagePath);

                        // Store embedding in database
                        synchronized (mobileFaceNet) {
                            mobileFaceNet.storeEmbedding(
                                    "face_embedding",
                                    result.imagePath, // galleryImagePath
                                    result.embeddings,
                                    result.processingTime,
                                    result.photoTimestamp,
                                    result.datingRankScore);
                            newlySavedImages++;
                        }

                        // Emit progress at every percent change
                        if (progressTracker.shouldEmitProgress(previouslySavedImages, newlySavedImages)) {
                            previouslySavedImages = newlySavedImages;
                            emitProgressEvent("FaceComparisonProgress",
                                    buildProgressData(progressTracker, providedFaceEmbeddings));
                        }

                    } else {
                        System.out.println(">>Processing failed for image: " + result.imagePath + ", success: "
                                + result.success + ", embeddings null: " + (result.embeddings == null));
                    }
                }

                System.out.println("Result processor completed");
            } catch (Exception e) {
                System.err.println("Result processor failed: " + e.getMessage());
                e.printStackTrace();
            }
        }, embeddingExecutor);
    }

    // Optimized task processing pipeline with better resource management
    private ProcessingResult processOptimizedImageTask(ImageProcessingTask task, ExecutorService embeddingExecutor,
            float[] providedFaceEmbeddings, int consumerId) {
        long startTime = System.currentTimeMillis();
        Bitmap matchedImageBitmap = null;
        Bitmap enhancedBitmap = null;
        Bitmap matchedFaceBitmap = null;

        try {
            // Step 1: Load image with early validation
            matchedImageBitmap = getBitmapFromString(task.imagePath);
            if (matchedImageBitmap == null) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Failed to load image", 0.0f,
                        task.photoTimestamp, 0.0f);
            }

            // Early memory check to prevent OOM
            if (matchedImageBitmap.getByteCount() > 50 * 1024 * 1024) { // 50MB limit
                matchedImageBitmap.recycle();
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Image too large", 0.0f, task.photoTimestamp,
                        0.0f);
            }

            // Step 2: Enhance image with optimized memory usage
            enhancedBitmap = enhanceImage(matchedImageBitmap);
            if (matchedImageBitmap != enhancedBitmap && matchedImageBitmap != null) {
                matchedImageBitmap.recycle();
                matchedImageBitmap = null;
            }

            if (enhancedBitmap == null) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Failed to enhance image", 0.0f,
                        task.photoTimestamp, 0.0f);
            }

            // Step 3: Detect and crop face with timeout protection
            FaceDetectionResult faceResult;
            try {
                faceResult = detectAndCropFace(enhancedBitmap);
            } catch (Exception e) {
                if (enhancedBitmap != null)
                    enhancedBitmap.recycle();
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Face detection error: " + e.getMessage(),
                        0.0f, task.photoTimestamp, 0.0f);
            }

            if (faceResult == null || faceResult.croppedFaceBitmap == null) {
                if (enhancedBitmap != null) {
                    enhancedBitmap.recycle();
                }
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "No face detected", 0.0f, task.photoTimestamp,
                        0.0f);
            }

            matchedFaceBitmap = faceResult.croppedFaceBitmap;

            // Step 3.5: Calculate dating rank score using face landmarks
            float datingRankScore = 0.0f;
            try {
                // Reload original image for ranking (ranking needs full image, not cropped
                // face)
                Bitmap rankingInputBitmap = getBitmapFromString(task.imagePath);
                if (rankingInputBitmap != null && faceResult.selectedFace != null) {
                    try {
                        datingRankScore = PhotoRankingCalculator.calculateRankingScore(
                                rankingInputBitmap,
                                faceResult.allFaces,
                                faceResult.selectedFace);
                    } finally {
                        // Only recycle if it's a different bitmap instance
                        if (rankingInputBitmap != matchedImageBitmap && !rankingInputBitmap.isRecycled()) {
                            rankingInputBitmap.recycle();
                        }
                    }
                }
            } catch (Exception e) {
                System.err.println(">>Dating rank scoring error for image " + task.index + ": " + e.getMessage());
                // Continue without ranking score - it's optional
                datingRankScore = 0.0f;
            }

            if (enhancedBitmap != null) {
                enhancedBitmap.recycle();
                enhancedBitmap = null;
            }

            // Step 4: Extract embeddings with better concurrency (using a semaphore or
            // pool)
            float[] embeddings;
            try {
                // Use a more sophisticated approach than simple synchronization
                embeddings = getEmbeddingsWithPooling(matchedFaceBitmap);
            } catch (Exception e) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Embedding extraction error: " + e.getMessage(),
                        0.0f, task.photoTimestamp, 0.0f);
            }

            if (embeddings == null || embeddings.length == 0) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Empty embeddings", 0.0f, task.photoTimestamp,
                        0.0f);
            }

            long processingTime = System.currentTimeMillis() - startTime;
            ProcessingResult result = new ProcessingResult(task.imagePath, task.index, embeddings, "",
                    processingTime, true, null, 0.0f, task.photoTimestamp, datingRankScore);

            if (task.index % 100 == 0) { // Log every 100th image
                System.out.println(">>Consumer " + consumerId + " processed image " + task.index +
                        " in " + processingTime + "ms");
            }

            return result;

        } catch (Exception e) {
            long processingTime = System.currentTimeMillis() - startTime;
            System.err.println(">>Consumer " + consumerId + " failed to process image " + task.index +
                    " (" + task.imagePath + "): " + e.getMessage());
            return new ProcessingResult(task.imagePath, task.index, null, null,
                    processingTime, false, e.getMessage(), 0.0f, task.photoTimestamp, 0.0f);
        } finally {
            // Aggressive bitmap cleanup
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

    // Semaphore-based embedding extraction for better concurrency
    private static final Semaphore embeddingSemaphore = new Semaphore(2); // Allow 2 concurrent embedding extractions

    private float[] getEmbeddingsWithPooling(Bitmap faceBitmap) throws InterruptedException {
        // embeddingSemaphore.acquire();
        MobileFaceNet mobileFaceNetfromPool = mobileFaceNetPool.acquire();
        try {
            return mobileFaceNetfromPool.getEmbeddings(faceBitmap);
        } finally {
            mobileFaceNetPool.release(mobileFaceNetfromPool);
        }
    }

    // Batch result processor for efficient database operations
    private CompletableFuture<Void> startResultBatcher(
            BlockingQueue<ProcessingResult> resultQueue,
            BlockingQueue<List<ProcessingResult>> batchResultQueue,
            ProcessingConfig config) {

        return CompletableFuture.runAsync(() -> {
            List<ProcessingResult> batch = new ArrayList<>();

            try {
                while (true) {
                    ProcessingResult result = resultQueue.poll(config.resultTimeoutMs, TimeUnit.MILLISECONDS);

                    if (result != null) {
                        // Check for poison pill
                        if ("POISON_PILL".equals(result.error)) {
                            // Send remaining batch if any
                            if (!batch.isEmpty()) {
                                batchResultQueue.offer(new ArrayList<>(batch), 5, TimeUnit.SECONDS);
                                batch.clear();
                            }
                            // Send poison pill to batch processor
                            batchResultQueue.offer(new ArrayList<>(), 5, TimeUnit.SECONDS); // Empty list as poison pill
                            break;
                        }

                        batch.add(result);

                        // Send batch when it reaches configured size or timeout
                        if (batch.size() >= config.batchSize) {
                            boolean offered = batchResultQueue.offer(new ArrayList<>(batch), 5, TimeUnit.SECONDS);
                            if (offered) {
                                batch.clear();
                            } else {
                                System.err.println("Failed to offer batch to batch result queue");
                            }
                        }
                    } else {
                        // Timeout occurred, send partial batch if any
                        if (!batch.isEmpty()) {
                            batchResultQueue.offer(new ArrayList<>(batch), 5, TimeUnit.SECONDS);
                            batch.clear();
                        }
                    }
                }
                System.out.println("Result batcher completed");
            } catch (InterruptedException e) {
                System.err.println("Result batcher interrupted");
                Thread.currentThread().interrupt();
            } catch (Exception e) {
                System.err.println("Result batcher error: " + e.getMessage());
                e.printStackTrace();
            }
        });
    }

    // Batch result processor for efficient database writes
    private CompletableFuture<Void> startBatchResultProcessor(
            BlockingQueue<List<ProcessingResult>> batchResultQueue,
            ProgressTracker progressTracker,
            float[] providedFaceEmbeddings,
            ProcessingConfig config) {

        return CompletableFuture.runAsync(() -> {
            int batchesProcessed = 0;
            int totalResultsProcessed = 0;

            try {
                while (true) {
                    List<ProcessingResult> batch = batchResultQueue.poll(config.resultTimeoutMs, TimeUnit.MILLISECONDS);

                    if (batch == null) {
                        continue; // Timeout, keep waiting
                    }

                    if (batch.isEmpty()) {
                        System.out.println("Batch result processor received poison pill, exiting");
                        break; // Poison pill
                    }

                    // Process batch efficiently
                    List<ProcessingResult> successfulResults = new ArrayList<>();
                    for (ProcessingResult result : batch) {
                        if (result.success && result.embeddings != null) {
                            successfulResults.add(result);
                        }
                    }

                    if (!successfulResults.isEmpty()) {
                        // Batch database operations for better performance
                        try {
                            processBatchResults(successfulResults);
                            newlySavedImages += successfulResults.size();
                            totalResultsProcessed += successfulResults.size();
                            batchesProcessed++;

                            // Emit progress for every batch
                            if (progressTracker.shouldEmitProgress(previouslySavedImages, newlySavedImages)) {
                                previouslySavedImages = newlySavedImages;
                                emitProgressEvent("FaceComparisonProgress",
                                        buildProgressData(progressTracker, providedFaceEmbeddings));
                            }

                            if (batchesProcessed % 10 == 0) {
                                System.out.println("Processed " + batchesProcessed + " batches, " +
                                        totalResultsProcessed + " successful results");
                            }

                        } catch (Exception e) {
                            System.err.println("Error processing batch: " + e.getMessage());
                            e.printStackTrace();
                        }
                    }
                }

                System.out.println("Batch result processor completed. Processed " + batchesProcessed +
                        " batches with " + totalResultsProcessed + " successful results");

            } catch (Exception e) {
                System.err.println("Batch result processor failed: " + e.getMessage());
                e.printStackTrace();
            }
        });
    }

    // Process a batch of results efficiently
    private void processBatchResults(List<ProcessingResult> results) {
        synchronized (mobileFaceNet) {
            for (ProcessingResult result : results) {
                try {
                    mobileFaceNet.storeEmbedding(
                            "face_embedding",
                            result.imagePath,
                            result.embeddings,
                            result.processingTime,
                            result.photoTimestamp,
                            result.datingRankScore);
                } catch (Exception e) {
                    System.err.println("Error storing embedding for " + result.imagePath + ": " + e.getMessage());
                }
            }
        }
    }

    // Enhanced shutdown with proper cleanup
    private void shutdownExecutorsGracefully(ExecutorService... executors) {
        for (ExecutorService executor : executors) {
            try {
                System.out.println("Shutting down executor gracefully");
                executor.shutdown();

                // Wait for termination with timeout
                if (!executor.awaitTermination(60, TimeUnit.SECONDS)) {
                    System.err.println("Executor did not terminate gracefully, forcing shutdown");
                    executor.shutdownNow();

                    // Wait a bit more after forced shutdown
                    if (!executor.awaitTermination(30, TimeUnit.SECONDS)) {
                        System.err.println("Executor did not terminate even after forced shutdown");
                    }
                }
            } catch (InterruptedException e) {
                System.err.println("Interrupted while shutting down executor");
                executor.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }
    }

    // Helper methods for producer-consumer coordination
    private void shutdownExecutors(ExecutorService... executors) {
        for (ExecutorService executor : executors) {
            executor.shutdown();
            try {
                if (!executor.awaitTermination(300, TimeUnit.SECONDS)) {
                    executor.shutdownNow();
                }
            } catch (InterruptedException e) {
                executor.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }
    }

    private WritableMap buildProgressData(ProgressTracker tracker, float[] providedFaceEmbeddings) {
        WritableMap data = Arguments.createMap();
        data.putInt("totalProcessed", tracker.getTotalProcessed());
        data.putInt("successfulProcessed", tracker.getSuccessfulProcessed());
        data.putInt("failedProcessed", tracker.getFailedProcessed());
        data.putInt("remainingImages", tracker.getRemainingImages());
        data.putDouble("progressPercent", tracker.getProgressPercent());
        data.putInt("totalImages", tracker.getTotalImages());

        WritableArray res = Arguments.createArray();
        try {
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> temp = mobileFaceNet
                    .getNewlyStoredEmbeddings(providedFaceEmbeddings, THERSHOLD);

            if (temp != null) {
                for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                    WritableMap embeddingsResult = Arguments.createMap();

                    ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                    double score = objectWithScore.getScore();
                    embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                    embeddingsResult.putString("score", String.valueOf(score));
                    embeddingsResult.putString("timeTakenToProcessEachImageInSec",
                            String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                    embeddingsResult.putString("photoTimestamp",
                            String.valueOf(imageEmbeddingsObjectBox.photoTimestamp));
                    embeddingsResult.putString("datingRankScore",
                            String.valueOf(imageEmbeddingsObjectBox.datingRankScore));
                    // embeddingsResult.putMap("photoQuality", Arguments.createMap()); //
                    // Placeholder

                    res.pushMap(embeddingsResult);
                }
            }
        } catch (Exception e) {
            System.err.println("Error getting stored embeddings for progress: " + e.getMessage());
        }

        WritableMap dataMap = Arguments.createMap();
        dataMap.putArray("results", res);
        data.putMap("data", dataMap);
        return data;
    }

    byte[] bitmapToNv21(Bitmap bitmap) {
        int width = bitmap.getWidth();
        int height = bitmap.getHeight();
        int[] argb = new int[width * height];
        bitmap.getPixels(argb, 0, width, 0, 0, width, height);

        int ySize = width * height;
        int uvSize = ((width + 1) / 2) * ((height + 1) / 2) * 2; // ceil(width/2) * ceil(height/2) * 2
        byte[] nv21 = new byte[ySize + uvSize];
        int yIndex = 0;
        int uvIndex = width * height;

        for (int j = 0; j < height; j++) {
            for (int i = 0; i < width; i++) {
                int c = argb[j * width + i];

                int r = (c >> 16) & 0xff;
                int g = (c >> 8) & 0xff;
                int b = c & 0xff;

                // BT.601 full range
                int y = ((66 * r + 129 * g + 25 * b + 128) >> 8) + 16;
                int u = ((-38 * r - 74 * g + 112 * b + 128) >> 8) + 128;
                int v = ((112 * r - 94 * g - 18 * b + 128) >> 8) + 128;

                // Clip
                y = y < 0 ? 0 : (y > 255 ? 255 : y);
                u = u < 0 ? 0 : (u > 255 ? 255 : u);
                v = v < 0 ? 0 : (v > 255 ? 255 : v);

                // Write Y
                nv21[yIndex++] = (byte) y;

                // Write interleaved VU (NV21)
                if ((j % 2 == 0) && (i % 2 == 0)) {
                    nv21[uvIndex++] = (byte) v;
                    nv21[uvIndex++] = (byte) u;
                }
            }
        }
        return nv21;
    }

    private FaceDetectionResult detectAndCropFace(Bitmap bitmap) {
        if (bitmap == null)
            return null;
        FaceDetector detector = null;
        try {
            detector = detectorPool.acquire();
            long startTime = System.currentTimeMillis();
            byte[] nv21Data = bitmapToNv21(bitmap);
            InputImage image = InputImage.fromByteArray(
                    nv21Data,
                    bitmap.getWidth(),
                    bitmap.getHeight(),
                    0,
                    android.graphics.ImageFormat.NV21);
            List<Face> faces = Tasks.await(detector.process(image), 30, TimeUnit.SECONDS);
            long endTime = System.currentTimeMillis();
            System.out.println("Face detection time (parallel): " + (endTime - startTime) + "ms");
            return processFaceDetectionResult(faces, bitmap);
        } catch (Exception e) {
            System.err.println("Parallel face detection error: " + e.getMessage());
            return null;
        } finally {
            if (detector != null)
                detectorPool.release(detector);
        }
    }

    private FaceDetectionResult processFaceDetectionResult(List<Face> faces, Bitmap originalBitmap) {
        if (faces == null || faces.isEmpty()) {
            System.out.println("No faces detected in image");
            return null;
        }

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

        Bitmap croppedFaceBitmap = cropFaceWithPadding(originalBitmap, selectedFace.getBoundingBox());
        return new FaceDetectionResult(croppedFaceBitmap, selectedFace, faces);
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
                    squareBottom - squareTop);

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
        if (originalBitmap == null || selectedFace == null)
            return result;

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
        features.brightness = 0;// calculateBrightness(originalBitmap);
        features.sharpness = 0;// estimateSharpness(originalBitmap);
        features.backgroundComplexity = 0;// estimateBackgroundComplexity(originalBitmap, bounds);
        float totalScore = features.totalScore();

        result.put("face_size_ratio", String.format("%.3f", features.faceSizeRatio));
        result.put("face_centering_score", String.format("%.3f", features.faceCenteringScore));
        result.put("brightness", String.format("%.3f", features.brightness));
        result.put("sharpness", String.format("%.3f", features.sharpness));
        result.put("background_complexity", String.format("%.3f", features.backgroundComplexity));
        result.put("total_score", String.format("%.3f", totalScore));
        return result;
    }

    public Bitmap getBitmapFromString(String encodedString) {
        try {
            if (encodedString.startsWith("data:image")) {
                String base64String = encodedString.substring(encodedString.indexOf(",") + 1);
                byte[] decodedBytes = Base64.decode(base64String, Base64.DEFAULT);
                Bitmap bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
                System.out.println("Decoded base64 bitmap: "
                        + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                return bitmap;
            } else if (encodedString.startsWith("file://") || encodedString.startsWith("content://")) {
                // Context context = getReactApplicationContext();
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
                    options.inSampleSize = calculateInSampleSize(options, 400, 400); // Max 1024x1024

                    Bitmap bitmap = BitmapFactory.decodeStream(newInputStream, null, options);
                    if (newInputStream != null) {
                        newInputStream.close();
                    }

                    System.out.println("Decoded URI bitmap: "
                            + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                    return bitmap;

                } catch (Exception e) {
                    System.err.println("Error loading bitmap from URI: " + e.getMessage());
                    e.printStackTrace();
                    return null;
                }
            } else if (encodedString.startsWith("/")) {
                // Handle regular file paths
                File file = new File(encodedString);
                if (!file.exists()) {
                    System.err.println("File does not exist: " + encodedString);
                    return null;
                }

                // First, get bitmap dimensions without loading the full image
                BitmapFactory.Options options = new BitmapFactory.Options();
                options.inJustDecodeBounds = true;
                BitmapFactory.decodeFile(file.getAbsolutePath(), options);

                // Calculate sample size to avoid memory issues
                options.inJustDecodeBounds = false;
                options.inSampleSize = calculateInSampleSize(options, 400, 400); // Max 1024x1024

                Bitmap bitmap = BitmapFactory.decodeFile(file.getAbsolutePath(), options);
                if (bitmap != null) {
                    // Apply EXIF orientation correction
                    int orientation = getExifOrientation(file.getAbsolutePath());
                    if (orientation != ExifInterface.ORIENTATION_NORMAL) {
                        System.out.println("Applying EXIF orientation correction: " + orientation);
                        bitmap = rotateBitmap(bitmap, orientation);
                    }
                }

                System.out.println("Decoded file path bitmap: "
                        + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                return bitmap;
            } else {
                // Assume it's a direct base64 string
                byte[] decodedBytes = Base64.decode(encodedString, Base64.DEFAULT);
                Bitmap bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
                System.out.println("Decoded direct base64 bitmap: "
                        + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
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
            while ((height / inSampleSize) >= reqHeight && (width / inSampleSize) >= reqWidth) {
                inSampleSize *= 2;
            }
        }
        return inSampleSize;
    }

    private int getExifOrientation(String imagePath) {
        try {
            ExifInterface exif = new ExifInterface(imagePath);
            int orientation = exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
            return orientation;
        } catch (Exception e) {
            System.err.println("Error reading EXIF orientation: " + e.getMessage());
            return ExifInterface.ORIENTATION_NORMAL;
        }
    }

    /**
     * Extracts the exact timestamp from a photo path.
     * Tries multiple methods in order: EXIF DATETIME_ORIGINAL, EXIF DATETIME, file
     * last modified, MediaStore DATE_TAKEN, current time.
     * 
     * @param imagePath The image path/string (can be file path, URI, or base64)
     * @return The photo timestamp in milliseconds, or current time if unable to
     *         extract
     */
    private long getPhotoTimestampFromPath(String imagePath) {
        if (imagePath == null || imagePath.isEmpty()) {
            return System.currentTimeMillis();
        }

        try {
            String filePath = null;

            // Extract file path from different formats
            if (imagePath.startsWith("file://")) {
                filePath = imagePath.replace("file://", "");
            } else if (imagePath.startsWith("/")) {
                filePath = imagePath;
            } else if (imagePath.startsWith("content://")) {
                // Try to get file path from content URI
                try {
                    Uri uri = Uri.parse(imagePath);
                    String[] projection = { MediaStore.Images.Media.DATA, MediaStore.Images.Media.DATE_TAKEN };
                    Cursor cursor = context.getContentResolver().query(uri, projection, null, null, null);
                    if (cursor != null && cursor.moveToFirst()) {
                        int dataColumn = cursor.getColumnIndex(MediaStore.Images.Media.DATA);
                        int dateTakenColumn = cursor.getColumnIndex(MediaStore.Images.Media.DATE_TAKEN);

                        // First try DATE_TAKEN from MediaStore
                        if (dateTakenColumn >= 0 && !cursor.isNull(dateTakenColumn)) {
                            long dateTaken = cursor.getLong(dateTakenColumn);
                            cursor.close();
                            if (dateTaken > 0) {
                                System.out.println("Using MediaStore DATE_TAKEN: " + dateTaken);
                                return dateTaken;
                            }
                        }

                        // Get file path for EXIF extraction
                        if (dataColumn >= 0 && !cursor.isNull(dataColumn)) {
                            filePath = cursor.getString(dataColumn);
                        }
                        cursor.close();
                    }
                } catch (Exception e) {
                    System.err.println("Error querying content URI: " + e.getMessage());
                }
            }

            // Try EXIF data if we have a file path
            if (filePath != null && !filePath.isEmpty()) {
                File file = new File(filePath);
                if (file.exists() && file.isFile()) {
                    try {
                        ExifInterface exif = new ExifInterface(filePath);

                        // Try DATETIME_ORIGINAL first (most accurate)
                        String dateTimeOriginal = exif.getAttribute(ExifInterface.TAG_DATETIME_ORIGINAL);
                        if (dateTimeOriginal != null && !dateTimeOriginal.isEmpty()) {
                            long timestamp = parseExifDateTime(dateTimeOriginal);
                            if (timestamp > 0) {
                                System.out.println(
                                        "Using EXIF DATETIME_ORIGINAL: " + dateTimeOriginal + " -> " + timestamp);
                                return timestamp;
                            }
                        }

                        // Try DATETIME as fallback
                        String dateTime = exif.getAttribute(ExifInterface.TAG_DATETIME);
                        if (dateTime != null && !dateTime.isEmpty()) {
                            long timestamp = parseExifDateTime(dateTime);
                            if (timestamp > 0) {
                                System.out.println("Using EXIF DATETIME: " + dateTime + " -> " + timestamp);
                                return timestamp;
                            }
                        }

                        // Fall back to file last modified time
                        long lastModified = file.lastModified();
                        if (lastModified > 0) {
                            System.out.println("Using file last modified time: " + lastModified);
                            return lastModified;
                        }
                    } catch (Exception e) {
                        System.err.println("Error reading EXIF data: " + e.getMessage());
                        // Fall back to file last modified
                        long lastModified = file.lastModified();
                        if (lastModified > 0) {
                            return lastModified;
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Error extracting photo timestamp: " + e.getMessage());
            e.printStackTrace();
        }

        // Final fallback to current time
        System.out.println("Could not extract timestamp from photo path, using current time");
        return System.currentTimeMillis();
    }

    /**
     * Parses EXIF datetime string (format: "yyyy:MM:dd HH:mm:ss") to milliseconds.
     * 
     * @param exifDateTime The EXIF datetime string
     * @return Timestamp in milliseconds, or 0 if parsing fails
     */
    private long parseExifDateTime(String exifDateTime) {
        if (exifDateTime == null || exifDateTime.isEmpty()) {
            return 0;
        }

        try {
            // EXIF datetime format: "yyyy:MM:dd HH:mm:ss"
            SimpleDateFormat exifFormat = new SimpleDateFormat("yyyy:MM:dd HH:mm:ss", Locale.US);
            return exifFormat.parse(exifDateTime).getTime();
        } catch (ParseException e) {
            System.err.println("Error parsing EXIF datetime: " + exifDateTime + " - " + e.getMessage());
            return 0;
        }
    }

    private Bitmap rotateBitmap(Bitmap bitmap, int orientation) {
        if (orientation == ExifInterface.ORIENTATION_NORMAL) {
            return bitmap;
        }

        Matrix matrix = new Matrix();
        switch (orientation) {
            case ExifInterface.ORIENTATION_ROTATE_90:
                matrix.postRotate(90);
                break;
            case ExifInterface.ORIENTATION_ROTATE_180:
                matrix.postRotate(180);
                break;
            case ExifInterface.ORIENTATION_ROTATE_270:
                matrix.postRotate(270);
                break;
            case ExifInterface.ORIENTATION_FLIP_HORIZONTAL:
                matrix.postScale(-1, 1);
                break;
            case ExifInterface.ORIENTATION_FLIP_VERTICAL:
                matrix.postScale(1, -1);
                break;
            case ExifInterface.ORIENTATION_TRANSPOSE:
                matrix.postRotate(90);
                matrix.postScale(-1, 1);
                break;
            case ExifInterface.ORIENTATION_TRANSVERSE:
                matrix.postRotate(270);
                matrix.postScale(-1, 1);
                break;
            default:
                return bitmap;
        }

        try {
            Bitmap rotatedBitmap = Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix,
                    true);
            if (rotatedBitmap != bitmap) {
                bitmap.recycle();
            }
            return rotatedBitmap;
        } catch (OutOfMemoryError e) {
            System.err.println("Out of memory while rotating bitmap: " + e.getMessage());
            return bitmap;
        }
    }

    private String saveBitmapToLocal(Bitmap bitmap, String filename) {
        if (bitmap == null) {
            System.err.println("Cannot save null bitmap");
            return "";
        }

        try {
            // Context context = getReactApplicationContext();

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
    public String saveBitmapToLocal(Bitmap bitmap) {
        return saveBitmapToLocal(bitmap, null);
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
        // Check if face is within center 20% area (means within 40% total area from
        // center)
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
        // TODO figure out how to detect clothes on a photo
        return 0;
    }

    private int calculateBackgroundPenalty(PhotoQualityFeatures features) {
        return (features.backgroundComplexity > 0.7f) ? -1 : 0;
    }

    // Feature calculation methods
    private float calculateImageBrightness(Bitmap bitmap) {
        if (bitmap == null)
            return 0f;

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
                totalBrightness += (long) (0.299 * r + 0.587 * g + 0.114 * b);
                pixelCount++;
            }
        }

        return pixelCount > 0 ? (totalBrightness / (float) pixelCount) / 255f : 0f;
    }

    private float calculateImageSharpness(Bitmap bitmap) {
        if (bitmap == null)
            return 0f;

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
                int gray = (int) (0.299 * Color.red(pixel) + 0.587 * Color.green(pixel) + 0.114 * Color.blue(pixel));
                int grayLeft = (int) (0.299 * Color.red(pixelLeft) + 0.587 * Color.green(pixelLeft)
                        + 0.114 * Color.blue(pixelLeft));
                int grayRight = (int) (0.299 * Color.red(pixelRight) + 0.587 * Color.green(pixelRight)
                        + 0.114 * Color.blue(pixelRight));
                int grayUp = (int) (0.299 * Color.red(pixelUp) + 0.587 * Color.green(pixelUp)
                        + 0.114 * Color.blue(pixelUp));
                int grayDown = (int) (0.299 * Color.red(pixelDown) + 0.587 * Color.green(pixelDown)
                        + 0.114 * Color.blue(pixelDown));

                // Calculate gradients
                double gx = grayRight - grayLeft;
                double gy = grayDown - grayUp;
                double gradient = Math.sqrt(gx * gx + gy * gy);

                totalGradient += gradient;
                count++;
            }
        }

        return count > 0 ? (float) (totalGradient / count) / 255f : 0f;
    }

    private float estimateBackgroundComplexity(Bitmap bitmap, Face primaryFace) {
        if (bitmap == null)
            return 0f;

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
                if (faceRect.contains(x, y))
                    continue;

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

        return count > 0 ? (float) (totalGradient / count) / (255f * 3f) : 0f;
    }

    private boolean detectSelfie(Bitmap bitmap, Face primaryFace) {
        if (bitmap == null || primaryFace == null)
            return false;

        // Simple heuristics for selfie detection:
        // 1. Face takes up a large portion of the image (selfies tend to have large
        // faces)
        // 2. Face is centered
        // 3. Image aspect ratio suggests mobile phone

        Rect faceRect = primaryFace.getBoundingBox();
        float faceArea = faceRect.width() * faceRect.height();
        float imageArea = bitmap.getWidth() * bitmap.getHeight();
        float faceSizeRatio = faceArea / imageArea;

        // Selfie indicators
        boolean largeFace = faceSizeRatio > 0.25f; // Face takes up more than 25% of image
        boolean centered = Math.abs(faceRect.centerX() - bitmap.getWidth() / 2f) < bitmap.getWidth() * 0.2f;

        float aspectRatio = (float) bitmap.getHeight() / bitmap.getWidth();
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

    // Add cleanup method to the module
    // @ReactMethod
    public void cleanup() {
        try {
            // Cleanup face detector
            cleanupFaceDetector();

            // Cleanup MobileFaceNet if needed
            if (mobileFaceNet != null) {
                mobileFaceNet.close();
            }

            System.out.println("MobileFaceNetModule cleanup completed");
        } catch (Exception e) {
            System.err.println("Error during cleanup: " + e.getMessage());
        }
    }

    public void getFilePath(String uriString, Promise promise) {
        try {
            Uri uri = Uri.parse(uriString);
            ContentResolver resolver = context.getContentResolver();

            String[] projection = { MediaStore.Images.Media.DATA };
            Cursor cursor = resolver.query(uri, projection, null, null, null);

            if (cursor != null && cursor.moveToFirst()) {
                int columnIndex = cursor.getColumnIndex(MediaStore.Images.Media.DATA);
                String filePath = cursor.getString(columnIndex);
                cursor.close();

                if (filePath != null && !filePath.isEmpty()) {
                    promise.resolve(filePath);
                    return;
                }
            }

            if ("file".equals(uri.getScheme())) {
                promise.resolve(uri.getPath());
                return;
            }

            cursor = resolver.query(uri, null, null, null, null);
            if (cursor != null && cursor.moveToFirst()) {
                int columnIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                String fileName = cursor.getString(columnIndex);
                cursor.close();

                if (fileName != null && !fileName.isEmpty()) {
                    promise.resolve(uriString);
                    return;
                }
            }

            promise.reject("ERROR", "Could not resolve path", null);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage(), null);
        }
    }

    public void expirePhotoPickerCache() {

        mobileFaceNet.removeEmbeddings();
    }

    /**
     * Public method to clear ObjectBox database - useful for resolving schema
     * conflicts
     */
    public void clearObjectBoxDatabase() {
        if (context != null) {
            clearObjectBoxDatabase(context);
        }
    }

    public File downloadModelIfNeeded(Context context, boolean forceDownload) throws IOException {

        return MobileFaceNet.downloadModelIfNeeded(context, forceDownload);

    }

    public Map<String, Object> compareSinglePhoto(String image, String referenceImage) {
        // Find face and compare between the two photos, return similarity score and
        // timestamp of the image

        if (mobileFaceNet == null) {
            throw new IllegalStateException("MobileFaceNet is not initialized");
        }

        long photoTimestamp = System.currentTimeMillis();
        float similarityScore = 0.0f;

        try {
            // Get bitmap from input base64/image string
            Bitmap bitmap1 = getBitmapFromString(image);
            Bitmap bitmap2 = getBitmapFromString(referenceImage);

            if (bitmap1 == null || bitmap2 == null) {
                throw new IllegalArgumentException("Input images could not be decoded");
            }

            // Detect and crop faces
            FaceDetectionResult faceResult1 = detectAndCropFace(bitmap1);
            FaceDetectionResult faceResult2 = detectAndCropFace(bitmap2);

            if (faceResult1 == null || faceResult1.croppedFaceBitmap == null || faceResult2 == null
                    || faceResult2.croppedFaceBitmap == null) {
                throw new IllegalArgumentException("Could not detect face in one of the images");
            }

            Bitmap faceBitmap1 = faceResult1.croppedFaceBitmap;
            Bitmap faceBitmap2 = faceResult2.croppedFaceBitmap;

            if (faceBitmap1 == null || faceBitmap2 == null) {
                throw new IllegalArgumentException("Could not detect face in one of the images");
            }

            // Get embeddings for both faces
            float[] embedding1 = mobileFaceNet.getEmbeddings(faceBitmap1);
            float[] embedding2 = mobileFaceNet.getEmbeddings(faceBitmap2);

            // Compare embeddings
            similarityScore = mobileFaceNet.getSimilarityScore(embedding1, embedding2);

            // Extract exact timestamp from photo path (EXIF data, file metadata, or
            // MediaStore)
            photoTimestamp = getPhotoTimestampFromPath(image);

        } catch (Exception e) {
            e.printStackTrace();
            // Return error values (score=0, current time) or handle as needed
        }

        return Map.of(
                "similarityScore", similarityScore,
                "photoTimestamp", photoTimestamp);
    }
}
