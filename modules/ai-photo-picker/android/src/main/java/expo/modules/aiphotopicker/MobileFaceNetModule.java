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
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.content.ContentValues;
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
public class MobileFaceNetModule  {
    // public static final String NAME = "MobileFaceNet";
    private final Double THERSHOLD = 0.35;
    private MobileFaceNet mobileFaceNet;
    private int previouslySavedImages = 0;
    private int newlySavedImages = 0;
    private Context context;
    private ImageProcessingDbHelper dbHelper; // Single instance for the module
    private final Object dbHelperLock = new Object(); // For thread-safe database operations
    
    // Variables to track ongoing comparison operations
    private final AtomicBoolean isComparisonRunning = new AtomicBoolean(false);
    private final AtomicBoolean shouldCancelComparison = new AtomicBoolean(false);
    private ExecutorService currentProducerExecutor;
    private ExecutorService currentConsumerExecutor;
    private ExecutorService currentEmbeddingExecutor;
    private List<CompletableFuture<Void>> currentProducerFutures;
    private List<CompletableFuture<Void>> currentConsumerFutures;
    private CompletableFuture<Void> currentResultProcessorFuture;
    private BlockingQueue<ImageProcessingTask> currentTaskQueue;
    private BlockingQueue<ProcessingResult> currentResultQueue;    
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

        public ProcessingResult(String imagePath, int index, float[] embeddings, String facePath,
                long processingTime, boolean success, String error, float similarityScore, long photoTimestamp) {
            this.imagePath = imagePath;
            this.index = index;
            this.embeddings = embeddings;
            this.facePath = facePath;
            this.processingTime = processingTime;
            this.success = success;
            this.error = error;
            this.similarityScore = similarityScore;
            this.photoTimestamp = photoTimestamp;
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
        private int lastEmittedPercent = -1;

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
            return Math.abs(previouslySavedImages-newlySavedImages)>=5;
//            int currentPercent = (int) getProgressPercent();
//            if (currentPercent > lastEmittedPercent) {
//                lastEmittedPercent = currentPercent;
//                return true;
//            }
//            return false;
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
        public final long taskTimeoutMs;
        public final long resultTimeoutMs;

        public ProcessingConfig() {
            int cores = Runtime.getRuntime().availableProcessors();
            long availableMemoryMB = Runtime.getRuntime().maxMemory() / (1024 * 1024);

            this.taskQueueSize = Math.min(100, (int) (availableMemoryMB / 10));
            this.resultQueueSize = Math.min(200, (int) (availableMemoryMB / 5));
            this.numProducers = Math.min(4, cores);
            this.numConsumers = Math.min(4, cores); // Reduced from 8 to 4 to prevent face detection overload
            this.numEmbeddingWorkers = 2; // Model constraint
            this.taskTimeoutMs = 5000;
            this.resultTimeoutMs = 2000;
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
                            .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_NONE)
                            .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_NONE)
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
            
            // Initialize ObjectBox before creating MobileFaceNet (only if not already initialized)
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
                            System.err.println(">>Failed to re-initialize ObjectBox after clearing: " + retryException.getMessage());
                            throw retryException;
                        }
                    } else {
                        throw objectBoxException;
                    }
                }
            } else {
                System.out.println(">>ObjectBox already initialized: " + ObjectBox.get());
            }
            
            System.out.println(">>Creating MobileFaceNet with assetManager: " + assetManager);
            try {
                mobileFaceNet = new MobileFaceNet(assetManager);
                System.out.println(">>MobileFaceNet created successfully: " + mobileFaceNet);
            } catch (IOException ioException) {
                System.err.println(">>MobileFaceNet creation failed (IOException): " + ioException.getMessage());
                ioException.printStackTrace();
                throw ioException;
            } catch (Exception mobileFaceNetException) {
                System.err.println(">>MobileFaceNet creation failed (Exception): " + mobileFaceNetException.getMessage());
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
                System.out.println(">>External ObjectBox database directory cleared: " + externalDbDir.getAbsolutePath());
            }
            
        } catch (Exception e) {
            System.err.println(">>Error clearing ObjectBox database: " + e.getMessage());
            e.printStackTrace();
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

    // SQLite helper for processed images
    public static class ImageProcessingDbHelper extends SQLiteOpenHelper {
        private static final String DATABASE_NAME = "image_processing.db";
        private static final int DATABASE_VERSION = 1;
        private final String tableName="processed_images";
        private static final String COLUMN_IMAGE_PATH = "image_path";
        private static final String COLUMN_TIMESTAMP = "timestamp";

        public ImageProcessingDbHelper(Context context, String tableName) {
            super(context, DATABASE_NAME, null, DATABASE_VERSION);
            // this.tableName = tableName;
        }

        @Override
        public void onCreate(SQLiteDatabase db) {
            System.out.println(">>tableName: " + tableName);
            String CREATE_TABLE = "CREATE TABLE IF NOT EXISTS " + tableName + " (" +
                    COLUMN_IMAGE_PATH + " TEXT PRIMARY KEY, " +
                    COLUMN_TIMESTAMP + " INTEGER)";
            db.execSQL(CREATE_TABLE);
        }

        @Override
        public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
            db.execSQL("DROP TABLE IF EXISTS " + tableName);
            onCreate(db);
        }

        public void insertProcessedImage(String imagePath, long timestamp) {
            try {
                SQLiteDatabase db = this.getWritableDatabase();
                ContentValues values = new ContentValues();
                values.put(COLUMN_IMAGE_PATH, imagePath);
                values.put(COLUMN_TIMESTAMP, timestamp);
                long result = db.insertWithOnConflict(tableName, null, values, SQLiteDatabase.CONFLICT_REPLACE);
                System.out.println(">>Image inserting to db: " + imagePath + ", result: " + result);
                db.close();
            } catch (Exception e) {
                System.err.println(">>Error inserting image to database: " + imagePath + ", error: " + e.getMessage());
                e.printStackTrace();
            }
        }

        public boolean isImageProcessed(String imagePath) {
            try {
                SQLiteDatabase db = this.getReadableDatabase();
                String query = "SELECT 1 FROM " + tableName + " WHERE " + COLUMN_IMAGE_PATH + " = ?";
                android.database.Cursor cursor = db.rawQuery(query, new String[]{imagePath});
                boolean exists = cursor.moveToFirst();
                cursor.close();
                db.close();
                if(exists){
                    System.out.println(">>Image already processed: " + imagePath);
                }
                return exists;
            } catch (Exception e) {
                System.err.println(">>Error checking if image is processed: " + imagePath + ", error: " + e.getMessage());
                e.printStackTrace();
                return false; // Assume not processed if there's an error
            }
        }
    }

    private String generateMd5(String s) {
        try {
            // Create MD5 Hash
            MessageDigest digest = java.security.MessageDigest.getInstance("MD5");
            digest.update(s.getBytes());
            byte messageDigest[] = digest.digest();

            // Create Hex String
            StringBuilder hexString = new StringBuilder();
            for (byte aMessageDigest : messageDigest) {
                String h = Integer.toHexString(0xFF & aMessageDigest);
                while (h.length() < 2)
                    h = "0" + h;
                hexString.append(h);
            }
            return hexString.toString();

        } catch (java.security.NoSuchAlgorithmException e) {
            e.printStackTrace();
        }
        // Fallback to a sanitized version if MD5 fails
        return s.replaceAll("[^a-zA-Z0-9]", "_");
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

        String sortOrder = MediaStore.Images.Media.DATE_MODIFIED + " DESC";

        int totalCount = 0;
        int skippedCount = 0;
        int exifFailedCount = 0;

        // Query both external and internal storage
        Uri[] collections = {
                MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                MediaStore.Images.Media.INTERNAL_CONTENT_URI
        };

        for (Uri collection : collections) {
            System.out.println("Scanning " + (collection == MediaStore.Images.Media.EXTERNAL_CONTENT_URI ? "external" : "internal") + " storage...");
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
                        long timestamp = getExifTimestamp(context, filePath, uri);
                        if (timestamp == 0) {
                            exifFailedCount++;
                            if (dateTakenColumn >= 0 && !cursor.isNull(dateTakenColumn)) {
                                timestamp = cursor.getLong(dateTakenColumn);
                                System.out.println("Using DATE_TAKEN for " + filePath + ": " + timestamp);
                            }
                        }
                        if (timestamp == 0 && dateModifiedColumn >= 0 && !cursor.isNull(dateModifiedColumn)) {
                            timestamp = cursor.getLong(dateModifiedColumn) * 1000; // Convert to milliseconds
                            System.out.println("Using DATE_MODIFIED for " + filePath + ": " + timestamp);
                        }

                        if (timestamp == 0) {
                            System.out.println(">>timestamp 0"+uri.toString()+filePath);
                        }

                        imagePaths.add(new ImagePathWithTimestamp(uri.toString(), timestamp));
                        totalCount++;
                    }
                }
            } catch (Exception e) {
                System.out.println("Error reading images from " + collection + ": " + e.getMessage());
            }
        }

        System.out.println("Total loaded " + totalCount + " images, skipped " + skippedCount + " unwanted images, EXIF failed for " + exifFailedCount + " images");
        System.out.println(">>sizeBefore" + imagePaths.size());

        List<ImagePathWithTimestamp> filteredImagePaths = new ArrayList<>();
        int alreadyProcessedCount = 0;
        synchronized (dbHelperLock) {
            for (ImagePathWithTimestamp img : imagePaths) {
                if (!dbHelper.isImageProcessed(img.imagePath)) {
                    filteredImagePaths.add(img);
                } else {
                    alreadyProcessedCount++;
                }
            }
        }
        System.out.println(">>sizeAfter" + filteredImagePaths.size() + ", already processed: " + alreadyProcessedCount);

        // Sort by timestamp in descending order
        filteredImagePaths.sort((img1, img2) -> Long.compare(img2.timestamp, img1.timestamp));
        return filteredImagePaths;
    }
    private long getExifTimestamp(Context context, String filePath, Uri uri) {
        try {
            // Try file path first
            File file = new File(filePath);
            ExifInterface exif;
            if (file.exists() && file.canRead()) {
                exif = new ExifInterface(filePath);
                System.out.println("Using file path for EXIF: " + filePath);
            } else {
                System.out.println("File inaccessible: " + filePath + ", trying Uri");
                try (InputStream is = context.getContentResolver().openInputStream(uri)) {
                    if (is == null) {
                        System.out.println("Failed to open InputStream for Uri: " + uri);
                        return 0;
                    }
                    exif = new ExifInterface(is);
                    System.out.println("Using Uri for EXIF: " + uri);
                }
            }

            // Try DateTimeOriginal first
            String dateTime = exif.getAttribute(ExifInterface.TAG_DATETIME_ORIGINAL);
            if (dateTime == null) {
                // Fallback to DateTime
                dateTime = exif.getAttribute(ExifInterface.TAG_DATETIME);
            }

            if (dateTime == null) {
                System.out.println("No EXIF date found for " + filePath);
                return 0;
            }

            // Try multiple date formats
            String[] dateFormats = {
                    "yyyy:MM:dd HH:mm:ss",
                    "yyyy-MM-dd HH:mm:ss",
                    "yyyy/MM/dd HH:mm:ss",
                    "yyyy:MM:dd'T'HH:mm:ss",
                    "yyyy-MM-dd'T'HH:mm:ss"
            };

            for (String format : dateFormats) {
                try {
                    SimpleDateFormat sdf = new SimpleDateFormat(format, Locale.US);
                    sdf.setLenient(false); // Strict parsing
                    long timestamp = sdf.parse(dateTime).getTime();
                    System.out.println("Parsed EXIF date for " + filePath + ": " + dateTime + " -> " + timestamp);
                    return timestamp;
                } catch (ParseException e) {
                    // Continue to next format
                }
            }

            System.out.println("Invalid EXIF date format for " + filePath + ": " + dateTime);
            return 0;

        } catch (IOException e) {
            System.out.println("IOException reading EXIF for " + filePath + ": " + e.getMessage());
            return 0;
        } catch (Exception e) {
            System.out.println("Unexpected error reading EXIF for " + filePath + ": " + e.getMessage());
            return 0;
        }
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

        return lowerPath.contains("screen")
                && (lowerPath.contains("short") || lowerPath.contains("record") || lowerPath.contains("snap"));
    }

    private static boolean isWhatsAppMediaPath(String lowerPath) {
        return  false;
//      return lowerPath.contains("whatsapp");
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
   public void isFaceAvailable(String providedImagePath, Promise promise){
        try{
            Bitmap bitmap = getBitmapFromString(providedImagePath);
            if (bitmap == null) {
                promise.resolve(false);
                return;
            }
            Pair<Map<String,String>,Bitmap> providedFaceBitmap = detectAndCropFace(bitmap);
            if (providedFaceBitmap == null || providedFaceBitmap.second==null) {
                promise.resolve(false);
                return;
            }
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("FACE_NOT_DETECTED", "failed to detect face", null);
        }
   }
    // @ReactMethod
    public void compare(String providedImagePath, Promise promise) {
        if (mobileFaceNet == null) {
            promise.reject("MODEL_NOT_INITIALIZED", "MobileFaceNet model failed to initialize. Please check logs for initialization errors.", null);
            return;
        }
        
        // Check if comparison is already running
        if (!isComparisonRunning.compareAndSet(false, true)) {
            promise.reject("COMPARISON_RUNNING", "Face comparison is already in progress. Please wait for it to complete or call stopComparison() to cancel.", null);
            return;
        }
        
        // Reset cancellation flag
        shouldCancelComparison.set(false);
        
        previouslySavedImages = 0;
        newlySavedImages = 0;
        // String tableName = "processed_" + generateMd5(providedImagePath);
        this.dbHelper = new ImageProcessingDbHelper(context, "");
        
//        mobileFaceNet.removeEmbeddings();

        try {
            long startTime = System.currentTimeMillis();

            // Process input image first
            Bitmap bitmap = getBitmapFromString(providedImagePath);
            if (bitmap == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode first bitmap from string",null);
                return;
            }

            Bitmap providedFaceBitmap = detectAndCropFace(bitmap).second;
            providedFaceBitmap = enhanceImage(providedFaceBitmap);

            if (providedFaceBitmap == null) {
                promise.reject("FACE_NOT_FOUND", "No face detected in the provided image",null);
                return;
            }

            if (mobileFaceNet == null) {
                promise.reject("MODEL_NOT_LOADED", "MobileFaceNet model not loaded",null);
                return;
            }

            System.out.println(">>compare--Face detected in input image. Processing gallery images...");
            float[] providedFaceEmbeddings = mobileFaceNet.getEmbeddings(providedFaceBitmap);
            if (providedFaceEmbeddings.length == 0) {
                promise.reject("EMPTY_EMBEDDINGS", "got empty embeddings provided image",null);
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

            // Setup queues with bounded capacity for backpressure
            currentTaskQueue = new ArrayBlockingQueue<>(config.taskQueueSize);
            currentResultQueue = new ArrayBlockingQueue<>(config.resultQueueSize);

            // Setup thread pools
            currentProducerExecutor = Executors.newFixedThreadPool(config.numProducers);
            currentConsumerExecutor = Executors.newFixedThreadPool(config.numConsumers);
            currentEmbeddingExecutor = Executors.newFixedThreadPool(config.numEmbeddingWorkers);

            // Emit initial progress event
            WritableMap initialProgressData = Arguments.createMap();
            initialProgressData.putInt("totalImages", imagePaths.size());
            initialProgressData.putInt("numProducers", config.numProducers);
            initialProgressData.putInt("numConsumers", config.numConsumers);
            initialProgressData.putInt("taskQueueSize", config.taskQueueSize);
            initialProgressData.putInt("resultQueueSize", config.resultQueueSize);
            initialProgressData.putString("status", "started");
            emitProgressEvent("FaceComparisonStarted", initialProgressData);

            try {
                // Start producers
                currentProducerFutures = startProducers(
                        imagePaths, currentTaskQueue, config);
                CompletableFuture<Void> allProducersDone = CompletableFuture.allOf(currentProducerFutures.toArray(new CompletableFuture[0]));

                // Start consumers
                currentConsumerFutures = startConsumers(
                        currentTaskQueue, currentResultQueue, currentConsumerExecutor, currentEmbeddingExecutor, progressTracker, config, providedFaceEmbeddings);
                CompletableFuture<Void> allConsumersDone = CompletableFuture.allOf(currentConsumerFutures.toArray(new CompletableFuture[0]));

                // Start result processor
                currentResultProcessorFuture = startResultProcessor(
                        currentResultQueue, currentEmbeddingExecutor, progressTracker, providedFaceEmbeddings, config);

                // Wait for producers to finish and then send poison pills to consumers
                allProducersDone.thenRun(() -> {
                    try {
                        System.out.println(">> All producers have finished. Posting poison pills for consumers.");
                        for (int i = 0; i < config.numConsumers; i++) {
                            currentTaskQueue.put(new ImageProcessingTask(null, -1, -1)); // Poison pill
                        }
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                });

                // Wait for consumers to finish and then send a poison pill to the result processor
                allConsumersDone.thenRun(() -> {
                    try {
                        System.out.println(">> All consumers have finished. Posting poison pill for result processor.");
                        currentResultQueue.put(new ProcessingResult(null, -1, null, null, 0, false, "POISON_PILL", 0, 0));
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                });

                // Wait for the entire pipeline to complete
                currentResultProcessorFuture.get(600, TimeUnit.SECONDS);

                System.out.println(
                        ">>compare--Producer-consumer processing completed for " + imagePaths.size() + " images");

            } catch (Exception e) {
                System.err.println(">>compare--Error in producer-consumer processing: " + e.getMessage());
                e.printStackTrace();
            } finally {
                // Shutdown executors
                shutdownExecutors(currentProducerExecutor, currentConsumerExecutor, currentEmbeddingExecutor);
                // Reset comparison state
                isComparisonRunning.set(false);
            }

            // Get final results
            long gettingDataFromDb = System.currentTimeMillis();
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> temp = mobileFaceNet
                    .getStoredEmbeddings(providedFaceEmbeddings, 10);
            long gotDataFromDb = System.currentTimeMillis();
            long timeToGetDataFromDb = gotDataFromDb - gettingDataFromDb;
            double timeTakenToGetDataFromDbInSec = (double) timeToGetDataFromDb / 1000;

            if (temp == null || temp.isEmpty()) {
                System.out.println(">>compare--no embeddings found in store");
                promise.reject("NO_EMBEDDINGS_FOUND", "no embeddings found in store", null);
                return;
            }

            // Build response
            WritableArray res = Arguments.createArray();
            WritableMap data = Arguments.createMap();

            for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                WritableMap embeddingsResult = Arguments.createMap();

                ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                double score = objectWithScore.getScore();
                if(score > THERSHOLD){
                    continue;
                }
                embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                embeddingsResult.putString("score", String.valueOf(score));
                embeddingsResult.putString("timeTakenToProcessEachImageInSec",
                        String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                embeddingsResult.putString("photoTimestamp", String.valueOf(imageEmbeddingsObjectBox.photoTimestamp));
//                embeddingsResult.putMap("photoQuality", Arguments.createMap()); // Placeholder

                res.pushMap(embeddingsResult);
            }

            // Cleanup
            providedFaceBitmap.recycle();
            bitmap.recycle();
//            mobileFaceNet.removeEmbeddings();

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
//            data.putLong("totalProcessingTimeMs", progressTracker.getElapsedTime());
            promise.resolve(data);

        } catch (Exception e) {
            System.out.println("new compare error:" + e.getMessage());

            // Emit error event
            WritableMap errorData = Arguments.createMap();
            errorData.putString("status", "error");
            errorData.putString("error", e.getMessage());
            emitProgressEvent("FaceComparisonError", errorData);
            promise.reject("COMPARISON_ERROR", e.getMessage(), e);
        } finally {
            // Ensure comparison state is reset even if there was an error
            isComparisonRunning.set(false);
        }
    }

    // Producer: Generates tasks from image paths
    private List<CompletableFuture<Void>> startProducers(
            List<ImagePathWithTimestamp> imagePaths,
            BlockingQueue<ImageProcessingTask> taskQueue,
            ProcessingConfig config) {

        List<CompletableFuture<Void>> futures = new ArrayList<>();

        for (int i = 0; i < config.numProducers; i++) {
            final int producerId = i;
            CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                try {
                    for (int j = producerId; j < imagePaths.size(); j += config.numProducers) {
                        // Check for cancellation
                        if (shouldCancelComparison.get() || Thread.currentThread().isInterrupted()) {
                            System.out.println("Producer " + producerId + " cancelled");
                            break;
                        }
                        
                        ImagePathWithTimestamp imagePathWithTimestamp = imagePaths.get(j);
                        ImageProcessingTask task = new ImageProcessingTask(
                                imagePathWithTimestamp.imagePath, j, imagePathWithTimestamp.timestamp);

                        taskQueue.put(task);
                    }
                    System.out.println("Producer " + producerId + " completed");
                } catch (InterruptedException e) {
                    System.err.println("Producer " + producerId + " interrupted: " + e.getMessage());
                    Thread.currentThread().interrupt();
                }
            });
            futures.add(future);
        }

        return futures;
    }

    // Consumer: Processes tasks and produces results
    private List<CompletableFuture<Void>> startConsumers(
            BlockingQueue<ImageProcessingTask> taskQueue,
            BlockingQueue<ProcessingResult> resultQueue,
            ExecutorService consumerExecutor,
            ExecutorService embeddingExecutor,
            ProgressTracker progressTracker,
            ProcessingConfig config,
            float[] providedFaceEmbeddings) {

        List<CompletableFuture<Void>> futures = new ArrayList<>();
        AtomicBoolean shouldStop = new AtomicBoolean(false);

        for (int i = 0; i < config.numConsumers; i++) {
            final int consumerId = i;
            CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                try {
                    while (true) {
                        // Check for cancellation before processing
                        if (shouldCancelComparison.get() || Thread.currentThread().isInterrupted()) {
                            System.out.println("Consumer " + consumerId + " cancelled");
                            break;
                        }
                        
                        ImageProcessingTask task;
                        try {
                            // Block until a task is available
                            task = taskQueue.take();
                        } catch (InterruptedException e) {
                            System.err.println("Consumer " + consumerId + " interrupted while waiting for a task.");
                            Thread.currentThread().interrupt();
                            break; // Exit if interrupted
                        }

                        // Check for poison pill
                        if (task.imagePath == null) {
                            break; // Exit loop
                        }

                        // Process the task
                        ProcessingResult result = processImageTask(task, embeddingExecutor, providedFaceEmbeddings);

                        try {
                            resultQueue.put(result); // This will block until space is available
                        } catch (InterruptedException e) {
                            Thread.currentThread().interrupt();
                            System.err.println("Consumer " + consumerId + " interrupted while waiting to put result in queue");
                            break; // Exit if interrupted
                        }

                        progressTracker.incrementProcessed(result.success);
                        if(result.success){
                            progressTracker.addProcessedResult(result);
                        }
                    }
                    System.out.println("Consumer " + consumerId + " completed");
                } catch (Exception e) {
                    System.err.println("Consumer " + consumerId + " failed: " + e.getMessage());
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
                    // Check for cancellation before processing
                    if (shouldCancelComparison.get() || Thread.currentThread().isInterrupted()) {
                        System.out.println("Result processor cancelled");
                        break;
                    }
                    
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
                                    result.photoTimestamp);
                            newlySavedImages++;
                        }
                        
                        // Emit progress at every percent change
                        if (progressTracker.shouldEmitProgress(previouslySavedImages, newlySavedImages)) {
                            previouslySavedImages = newlySavedImages;
                            emitProgressEvent("FaceComparisonProgress",
                                    buildProgressData(progressTracker,providedFaceEmbeddings));
                        }
                        
                    } else {
                        System.out.println(">>Processing failed for image: " + result.imagePath + ", success: " + result.success + ", embeddings null: " + (result.embeddings == null));
                    }
                    
                    synchronized (dbHelperLock) {
                        dbHelper.insertProcessedImage(result.imagePath, result.photoTimestamp);
                    }
                }

                System.out.println("Result processor completed");
            } catch (Exception e) {
                System.err.println("Result processor failed: " + e.getMessage());
                e.printStackTrace();
            }
        }, embeddingExecutor);
    }

    // Task processing pipeline
    private ProcessingResult processImageTask(ImageProcessingTask task, ExecutorService embeddingExecutor, float[] providedFaceEmbeddings) {
        long startTime = System.currentTimeMillis();
        Bitmap matchedImageBitmap = null;
        Bitmap enhancedBitmap = null;
        Bitmap matchedFaceBitmap = null;

        System.out.println(">>Starting to process image task: " + task.imagePath);

        // Check for cancellation before processing
        if (shouldCancelComparison.get() || Thread.currentThread().isInterrupted()) {
            return new ProcessingResult(task.imagePath, task.index, null, null,
                    System.currentTimeMillis() - startTime, false, "Processing cancelled", 0.0f, task.photoTimestamp);
        }

        try {
            // Step 1: Load image
            matchedImageBitmap = getBitmapFromString(task.imagePath);
            if (matchedImageBitmap == null) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Failed to load image", 0.0f, task.photoTimestamp);
            }

            // Step 2: Enhance image
            enhancedBitmap = enhanceImage(matchedImageBitmap);
            if (matchedImageBitmap != enhancedBitmap) {
                matchedImageBitmap.recycle();
                matchedImageBitmap = null;
            }

            if (enhancedBitmap == null) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "Failed to enhance image", 0.0f, task.photoTimestamp);
            }

            // Step 3: Detect and crop face
            Pair<Map<String, String>, Bitmap> faceResult = detectAndCropFace(enhancedBitmap);
            enhancedBitmap.recycle();
            enhancedBitmap = null;

            if (faceResult == null || faceResult.second == null) {
                return new ProcessingResult(task.imagePath, task.index, null, null,
                        System.currentTimeMillis() - startTime, false, "No face detected", 0.0f, task.photoTimestamp);
            }

            matchedFaceBitmap = faceResult.second;
            String matchedFacePath = "";//saveBitmapToLocal(matchedFaceBitmap); we don't need this

            // Step 4: Extract embeddings (synchronized due to model constraints)
            float[] embeddings;
            synchronized (mobileFaceNet) {
                embeddings = mobileFaceNet.getEmbeddings(matchedFaceBitmap);
            }

            if (embeddings.length == 0) {
                return new ProcessingResult(task.imagePath, task.index, null, matchedFacePath,
                        System.currentTimeMillis() - startTime, false, "Empty embeddings", 0.0f, task.photoTimestamp);
            }

            float similarityScore = 0.0f;//mobileFaceNet.getSimilarityScore(providedFaceEmbeddings, embeddings);

            ProcessingResult result = new ProcessingResult(task.imagePath, task.index, embeddings, matchedFacePath,
                    System.currentTimeMillis() - startTime, true, null, similarityScore, task.photoTimestamp);
            System.out.println(">>Successfully processed image task: " + task.imagePath + ", processing time: " + result.processingTime + "ms");
            return result;

        } catch (Exception e) {
            ProcessingResult result = new ProcessingResult(task.imagePath, task.index, null, null,
                    System.currentTimeMillis() - startTime, false, e.getMessage(), 0.0f, task.photoTimestamp);
            System.err.println(">>Failed to process image task: " + task.imagePath + ", error: " + e.getMessage());
            return result;
        } finally {
            // Cleanup bitmaps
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

    private WritableMap buildProgressData(ProgressTracker tracker,float[] providedFaceEmbeddings) {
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
            .getStoredEmbeddings(providedFaceEmbeddings, 10);
            
            if (temp != null) {
                for (ObjectWithScore<ImageEmbeddingsObjectBox> objectWithScore : temp) {
                    WritableMap embeddingsResult = Arguments.createMap();

                    ImageEmbeddingsObjectBox imageEmbeddingsObjectBox = objectWithScore.get();
                    double score = objectWithScore.getScore();
                    if(score > THERSHOLD){
                        continue;
                    }
                    embeddingsResult.putString("matchedImagePath", imageEmbeddingsObjectBox.galleryImagePath);
                    embeddingsResult.putString("score", String.valueOf(score));
                    embeddingsResult.putString("timeTakenToProcessEachImageInSec",
                            String.valueOf(imageEmbeddingsObjectBox.timeTakenToProcessEachImage));
                    embeddingsResult.putString("photoTimestamp", String.valueOf(imageEmbeddingsObjectBox.photoTimestamp));
//                    embeddingsResult.putMap("photoQuality", Arguments.createMap()); // Placeholder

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

    private Pair<Map<String, String>, Bitmap> detectAndCropFace(Bitmap bitmap) {
        if (bitmap == null) {
            return null;
        }

        // Synchronize face detection to prevent overwhelming the ML Kit detector
        synchronized (faceDetectorLock) {
            try {
                FaceDetector detector = getFaceDetector();
                InputImage image = InputImage.fromBitmap(bitmap, 0);

                // Use Tasks.await to make the call synchronous. This avoids holding the lock
                // while waiting on a latch, which can cause deadlocks if MLKit tasks back up.
                List<Face> faces = Tasks.await(detector.process(image), 30, TimeUnit.SECONDS);
                return processFaceDetectionResult(faces, bitmap);

            } catch (ExecutionException e) {
                System.err.println("Face detection task failed: " + e.getMessage());
                return null;
            } catch (TimeoutException e) {
                System.err.println("Face detection timed out after 30 seconds.");
                return null;
            } catch (InterruptedException e) {
                System.err.println("Face detection interrupted.");
                Thread.currentThread().interrupt();
                return null;
            } catch (Exception e) {
                System.err.println("An unexpected error occurred during face detection: " + e.getMessage());
                return null;
            }
        }
    }

    private Pair<Map<String, String>, Bitmap> processFaceDetectionResult(List<Face> faces, Bitmap originalBitmap) {
        if (faces == null || faces.isEmpty()) {
            System.out.println("No faces detected in image");
            return null;
        }
         if (faces.size() > 1) {
         System.out.println("more than one face detected in image"+originalBitmap);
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
        // Map<String, String> photoDetailsMap =
        // getPhototAndBackgroundRanks(originalBitmap, selectedFace, faces.size());

        Bitmap croppedFaceBitmap = cropFaceWithPadding(originalBitmap, selectedFace.getBoundingBox());
        return new Pair<Map<String, String>, Bitmap>(null, croppedFaceBitmap);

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
                    options.inSampleSize = calculateInSampleSize(options, 1024, 1024); // Max 1024x1024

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
                options.inSampleSize = calculateInSampleSize(options, 1024, 1024); // Max 1024x1024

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
            final int halfHeight = height / 2;
            final int halfWidth = width / 2;

            while ((halfHeight / inSampleSize) >= reqHeight && (halfWidth / inSampleSize) >= reqWidth) {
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
            Bitmap rotatedBitmap = Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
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
            // Stop any ongoing comparison first
            stopComparison();
            
            // Cleanup face detector
            cleanupFaceDetector();

            // Cleanup MobileFaceNet if needed
            if (mobileFaceNet != null) {
                mobileFaceNet.close();
            }

            // Cleanup database helper
            if (dbHelper != null) {
                dbHelper.close();
                System.out.println(">>Database helper closed successfully");
            }

            System.out.println("MobileFaceNetModule cleanup completed");
        } catch (Exception e) {
            System.err.println("Error during cleanup: " + e.getMessage());
        }
    }
    
    /**
     * Check if face comparison is currently running
     */
    public boolean isComparisonRunning() {
        return isComparisonRunning.get();
    }
    
    /**
     * Stops all ongoing operations started by the compare method
     */
    public void stopComparison() {
        System.out.println(">>stopComparison called - attempting to cancel all ongoing operations");
        
        try {
            // Set cancellation flag
            shouldCancelComparison.set(true);
            
            // Cancel all futures
            if (currentProducerFutures != null) {
                System.out.println(">>Cancelling " + currentProducerFutures.size() + " producer futures");
                for (CompletableFuture<Void> future : currentProducerFutures) {
                    if (future != null && !future.isDone()) {
                        future.cancel(true);
                    }
                }
            }
            
            if (currentConsumerFutures != null) {
                System.out.println(">>Cancelling " + currentConsumerFutures.size() + " consumer futures");
                for (CompletableFuture<Void> future : currentConsumerFutures) {
                    if (future != null && !future.isDone()) {
                        future.cancel(true);
                    }
                }
            }
            
            if (currentResultProcessorFuture != null && !currentResultProcessorFuture.isDone()) {
                System.out.println(">>Cancelling result processor future");
                currentResultProcessorFuture.cancel(true);
            }
            
            // Shutdown executors immediately
            if (currentProducerExecutor != null && !currentProducerExecutor.isShutdown()) {
                System.out.println(">>Shutting down producer executor");
                currentProducerExecutor.shutdownNow();
            }
            
            if (currentConsumerExecutor != null && !currentConsumerExecutor.isShutdown()) {
                System.out.println(">>Shutting down consumer executor");
                currentConsumerExecutor.shutdownNow();
            }
            
            if (currentEmbeddingExecutor != null && !currentEmbeddingExecutor.isShutdown()) {
                System.out.println(">>Shutting down embedding executor");
                currentEmbeddingExecutor.shutdownNow();
            }
            
            // Clear queues to unblock any waiting threads
            if (currentTaskQueue != null) {
                System.out.println(">>Clearing task queue (" + currentTaskQueue.size() + " items)");
                currentTaskQueue.clear();
                // Add poison pills to unblock consumers
                try {
                    for (int i = 0; i < 10; i++) { // Add multiple poison pills to ensure all consumers get one
                        currentTaskQueue.offer(new ImageProcessingTask(null, -1, -1));
                    }
                } catch (Exception e) {
                    System.err.println(">>Error adding poison pills to task queue: " + e.getMessage());
                }
            }
            
            if (currentResultQueue != null) {
                System.out.println(">>Clearing result queue (" + currentResultQueue.size() + " items)");
                currentResultQueue.clear();
                // Add poison pill to unblock result processor
                try {
                    currentResultQueue.offer(new ProcessingResult(null, -1, null, null, 0, false, "POISON_PILL", 0, 0));
                } catch (Exception e) {
                    System.err.println(">>Error adding poison pill to result queue: " + e.getMessage());
                }
            }
            
            // Reset state
            isComparisonRunning.set(false);
            
            // Emit cancellation event
            WritableMap cancelData = Arguments.createMap();
            cancelData.putString("status", "cancelled");
            cancelData.putString("message", "Face comparison was cancelled");
            emitProgressEvent("FaceComparisonCancelled", cancelData);
            
            System.out.println(">>stopComparison completed successfully");
            
        } catch (Exception e) {
            System.err.println(">>Error in stopComparison: " + e.getMessage());
            e.printStackTrace();
        } finally {
            // Ensure state is reset even if there was an error
            isComparisonRunning.set(false);
            shouldCancelComparison.set(false);
        }
    }
    public void getFilePath(String uriString, Promise promise) {
        try {
            Uri uri = Uri.parse(uriString);
            ContentResolver resolver = context.getContentResolver();
            
            String[] projection = {MediaStore.Images.Media.DATA};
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
        clearProcessedImagesTable();
    }
    
    /**
     * Public method to clear ObjectBox database - useful for resolving schema conflicts
     */
    public void clearObjectBoxDatabase() {
        if (context != null) {
            clearObjectBoxDatabase(context);
        }
    }
    
    public void clearProcessedImagesTable() {
        try {
            synchronized (dbHelperLock) {
                if (dbHelper != null) {
                    SQLiteDatabase db = dbHelper.getWritableDatabase();
                    db.delete(dbHelper.tableName, null, null);
                    db.close();
                    System.out.println(">>Processed images table cleared successfully");
                } else {
                    System.out.println(">>Database helper is null, creating new instance to clear table");
                    ImageProcessingDbHelper tempDbHelper = new ImageProcessingDbHelper(context, "");
                    SQLiteDatabase db = tempDbHelper.getWritableDatabase();
                    db.delete(tempDbHelper.tableName, null, null);
                    db.close();
                    tempDbHelper.close();
                    System.out.println(">>Processed images table cleared successfully using temporary helper");
                }
            }
        } catch (Exception e) {
            System.err.println(">>Error clearing processed images table: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
