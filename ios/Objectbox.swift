////
////  Objectbox.swift
////  Schmooze
////
////  Created by Ayush Singh on 6/26/25.
////
//
//
//import ObjectBox
//import Foundation
//
//class ObjectBox {
//    private static var store: Store?
//    
//    static func initStore() throws {
//        // Get the documents directory for storing the database
//        let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
//        let objectBoxPath = documentsPath.appendingPathComponent("objectbox")
//        
//        // Create the directory if it doesn't exist
//        try FileManager.default.createDirectory(at: objectBoxPath, withIntermediateDirectories: true)
//        
//        // Initialize the store with the generated model
//        store = try Store(directoryPath: objectBoxPath.path)
//        
//        print("ObjectBox initialized successfully at: \(objectBoxPath.path)")
//    }
//    
//    static func getStore() -> Store? {
//        return store
//    }
//    
//    static func closeStore() {
//        store?.close()
//        store = nil
//        print("ObjectBox store closed")
//    }
//    
//    // Helper method to get a box for a specific entity type
//    static func box<T: ObjectBox.Entity>(for entityType: T.Type) -> Box<T>? {
//        guard let store = store else {
//            print("ObjectBox store not initialized")
//            return nil
//        }
//        return store.box(for: entityType)
//    }
//    
//    // Helper method to get the ImageEmbedding box specifically
//    static func imageEmbeddingBox() -> Box<ImageEmbedding>? {
//        return box(for: ImageEmbedding.self)
//    }
//}
//
//// Extension to provide convenience methods for common operations
//extension ObjectBox {
//    
//    // Save an entity
//    static func save<T: ObjectBox.Entity>(_ entity: T) throws {
//        guard let box = box(for: T.self) else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        try box.put(entity)
//    }
//    
//    // Save multiple entities
//    static func save<T: ObjectBox.Entity>(_ entities: [T]) throws {
//        guard let box = box(for: T.self) else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        try box.put(entities)
//    }
//    
//    // Remove an entity
//    static func remove<T: ObjectBox.Entity>(_ entity: T) throws {
//        guard let box = box(for: T.self) else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        try box.remove(entity)
//    }
//    
//    // Remove all entities of a type
//    static func removeAll<T: ObjectBox.Entity>(_ entityType: T.Type) throws {
//        guard let box = box(for: entityType) else {
//            throw ObjectBoxError.storeNotInitialized
//        }
//        try box.removeAll()
//    }
//    
//    // Query entities
//    static func query<T: ObjectBox.Entity>(_ entityType: T.Type, _ query: (QueryBuilder<T>) -> Query<T>) -> Query<T>? {
//        guard let box = box(for: entityType) else {
//            return nil
//        }
//        return query(box.query())
//    }
//    
//    // Get all entities of a type
//    static func getAll<T: ObjectBox.Entity>(_ entityType: T.Type) -> [T]? {
//        guard let box = box(for: entityType) else {
//            return nil
//        }
//        return try? box.all()
//    }
//}
//
//// Custom error types
//enum ObjectBoxError: Error, LocalizedError {
//    case storeNotInitialized
//    case entityNotFound
//    case saveFailed
//    case removeFailed
//    
//    var errorDescription: String? {
//        switch self {
//        case .storeNotInitialized:
//            return "ObjectBox store has not been initialized"
//        case .entityNotFound:
//            return "Entity not found in the database"
//        case .saveFailed:
//            return "Failed to save entity to database"
//        case .removeFailed:
//            return "Failed to remove entity from database"
//        }
//    }
//}
//
//// Convenience extension for ImageEmbedding operations
//extension ObjectBox {
//    
//    // Save ImageEmbedding with error handling
//    static func saveImageEmbedding(_ embedding: ImageEmbedding) throws {
//        try save(embedding)
//    }
//    
//    // Get all ImageEmbeddings
//    static func getAllImageEmbeddings() -> [ImageEmbedding]? {
//        return getAll(ImageEmbedding.self)
//    }
//    
//    // Query ImageEmbeddings with similarity search
//    static func findSimilarImageEmbeddings(to embeddings: [Float], limit: Int = 10) -> [ImageEmbedding]? {
//        guard let box = imageEmbeddingBox() else {
//            return nil
//        }
//        
//        // Use HNSW index for similarity search
//      let query = box.query { ImageEmbedding.embeddings }
//            .build()
//        
//        // Note: The actual similarity search implementation would depend on your specific requirements
//        // This is a basic implementation - you might need to customize based on your similarity metric
//        
//        return try? query.find(limit: limit)
//    }
//    
//    // Remove all ImageEmbeddings
//    static func removeAllImageEmbeddings() throws {
//        try removeAll(ImageEmbedding.self)
//    }
//    
//    // Get ImageEmbedding by ID
//    static func getImageEmbedding(id: Id) -> ImageEmbedding? {
//        guard let box = imageEmbeddingBox() else {
//            return nil
//        }
//        return try? box.get(id)
//    }
//}
