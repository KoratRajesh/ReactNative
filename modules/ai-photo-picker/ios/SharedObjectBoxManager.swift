import Foundation
import ObjectBox

/**
 * Shared ObjectBox Manager for accessing the main app's ObjectBox store
 * This allows Expo modules to use the same ObjectBox database as the main app
 */
public class SharedObjectBoxManager {
    private static var sharedStore: Store?
    
    // MARK: - Store Management
    
    /**
     * Initialize or get the shared ObjectBox store
     * This should be called from the main app first, then modules can access it
     */
    public static func initializeStore(directoryPath: String? = nil) throws {
        guard sharedStore == nil else {
            print("ObjectBox store already initialized")
            return
        }
        
        let storePath: String
        if let directoryPath = directoryPath {
            storePath = directoryPath
        } else {
            // Use default path in Documents/objectbox
            let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            storePath = documentsPath.appendingPathComponent("objectbox").path
            
            // Create directory if it doesn't exist
            try FileManager.default.createDirectory(atPath: storePath, withIntermediateDirectories: true)
        }
        
        // Initialize the store using the generated Store initializer
        sharedStore = try Store(directoryPath: storePath)
        print("SharedObjectBoxManager: Store initialized at \(storePath)")
    }
    
    /**
     * Get the shared ObjectBox store
     */
    public static func getStore() -> Store? {
        return sharedStore
    }
    
    /**
     * Get the ImageEmbedding box from the shared store
     */
//    public static func getImageEmbeddingBox() -> Box<ImageEmbedding>? {
//        guard let store = sharedStore else {
//            print("SharedObjectBoxManager: Store not initialized")
//            return nil
//        }
//        return store.box(for: ImageEmbedding.self)
//    }
    
    /**
     * Save an ImageEmbedding entity
     */
//    public static func saveImageEmbedding(_ embedding: ImageEmbedding) throws {
//        guard let box = getImageEmbeddingBox() else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        try box.put(embedding)
//        print("SharedObjectBoxManager: Saved ImageEmbedding with ID \(embedding.id)")
//    }
    
    /**
     * Find similar ImageEmbeddings using HNSW vector search
     */
//    public static func findSimilarImageEmbeddings(
//        to queryEmbeddings: [Float], 
//        maxResults: Int = 10,
//        scoreThreshold: Double = 0.7
//    ) throws -> [(ImageEmbedding, Double)] {
//        guard let box = getImageEmbeddingBox() else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        
//        // Create HNSW query for similarity search
//        let query = try box.query {
//            ImageEmbedding.embeddings.nearestNeighbors(
//                queryVector: queryEmbeddings,
//                maxResultCount: UInt32(maxResults)
//            )
//        }
//        
//        // Execute the query and get results with scores
//        let resultsWithScores = try query.findWithScores()
//        
//        // Filter by score threshold and return as tuples
//        return resultsWithScores
//            .filter { $0.score >= scoreThreshold }
//            .map { ($0.object, $0.score) }
//    }
    
    /**
     * Remove all ImageEmbeddings
     */
//    public static func removeAllImageEmbeddings() throws {
//        guard let box = getImageEmbeddingBox() else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        try box.removeAll()
//        print("SharedObjectBoxManager: Removed all ImageEmbeddings")
//    }
}

// MARK: - Error Handling
public enum ObjectBoxError: Error, LocalizedError {
    case storeNotInitialized
    case entityNotFound
    case saveFailed(String)
    case queryFailed(String)
    
    public var errorDescription: String? {
        switch self {
        case .storeNotInitialized:
            return "ObjectBox store has not been initialized"
        case .entityNotFound:
            return "Entity not found in the database"
        case .saveFailed(let message):
            return "Failed to save entity: \(message)"
        case .queryFailed(let message):
            return "Query failed: \(message)"
        }
    }
}
