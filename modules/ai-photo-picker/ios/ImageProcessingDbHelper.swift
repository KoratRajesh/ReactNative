import Foundation
import SQLite3

public class ImageProcessingDbHelper: NSObject {
    
    // MARK: - Constants
    private static let DATABASE_NAME = "image_processing.db"
    private static let TABLE_NAME = "processed_images"
    private static let COLUMN_IMAGE_PATH = "image_path"
    private static let COLUMN_TIMESTAMP = "timestamp"
    
    // MARK: - Properties
    private var database: OpaquePointer?
    private let tableName: String
    
    // MARK: - Initialization
    public init(tableName: String = "processed_images") {
        self.tableName = tableName
        super.init()
        setupDatabase()
    }
    
    // MARK: - Database Setup
    private func setupDatabase() {
        let databaseURL = getDatabaseURL()
        
        // Open database
        if sqlite3_open(databaseURL.path, &database) == SQLITE_OK {
            print(">>Database opened successfully at: \(databaseURL.path)")
            createTableIfNeeded()
        } else {
            print(">>Error opening database")
        }
    }
    
    // MARK: - Database URL
    private func getDatabaseURL() -> URL {
        let documentsDirectory = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first!
        return documentsDirectory.appendingPathComponent(ImageProcessingDbHelper.DATABASE_NAME)
    }
    

    
    // MARK: - Table Creation
    private func createTableIfNeeded() {
        guard let database = database else { return }
        
        let createTableSQL = """
            CREATE TABLE IF NOT EXISTS \(tableName) (
                \(ImageProcessingDbHelper.COLUMN_IMAGE_PATH) TEXT PRIMARY KEY,
                \(ImageProcessingDbHelper.COLUMN_TIMESTAMP) INTEGER
            )
        """
        
        var statement: OpaquePointer?
        if sqlite3_prepare_v2(database, createTableSQL, -1, &statement, nil) == SQLITE_OK {
            if sqlite3_step(statement) == SQLITE_DONE {
                print(">>Table created successfully")
            } else {
                print(">>Error creating table")
            }
        } else {
            print(">>Error preparing create table statement")
        }
        sqlite3_finalize(statement)
    }
    
    // MARK: - Database Operations
    public func insertProcessedImage(_ imagePath: String, timestamp: Int64) {
        guard let database = database else { return }
        
        let insertSQL = "INSERT OR REPLACE INTO \(tableName) (\(ImageProcessingDbHelper.COLUMN_IMAGE_PATH), \(ImageProcessingDbHelper.COLUMN_TIMESTAMP)) VALUES (?, ?)"
        
        var statement: OpaquePointer?
        if sqlite3_prepare_v2(database, insertSQL, -1, &statement, nil) == SQLITE_OK {
            sqlite3_bind_text(statement, 1, (imagePath as NSString).utf8String, -1, nil)
            sqlite3_bind_int64(statement, 2, timestamp)
            
            if sqlite3_step(statement) == SQLITE_DONE {
                print(">>Image inserting to db: \(imagePath)")
            } else {
                print(">>Error inserting image to database: \(imagePath)")
            }
        } else {
            print(">>Error preparing insert statement")
        }
        sqlite3_finalize(statement)
    }
    
    public func isImageProcessed(_ imagePath: String) -> Bool {
        guard let database = database else { return false }
        
        let querySQL = "SELECT 1 FROM \(tableName) WHERE \(ImageProcessingDbHelper.COLUMN_IMAGE_PATH) = ?"
        
        var statement: OpaquePointer?
        if sqlite3_prepare_v2(database, querySQL, -1, &statement, nil) == SQLITE_OK {
            sqlite3_bind_text(statement, 1, (imagePath as NSString).utf8String, -1, nil)
            
            if sqlite3_step(statement) == SQLITE_ROW {
                print(">>Image already processed: \(imagePath)")
                sqlite3_finalize(statement)
                return true
            }
        } else {
            print(">>Error preparing query statement")
        }
        sqlite3_finalize(statement)
        return false
    }
    
    // MARK: - Database Cleanup
    public func clearProcessedImagesTable() {
        guard let database = database else { return }
        
        let deleteSQL = "DELETE FROM \(tableName)"
        
        var statement: OpaquePointer?
        if sqlite3_prepare_v2(database, deleteSQL, -1, &statement, nil) == SQLITE_OK {
            if sqlite3_step(statement) == SQLITE_DONE {
                print(">>Processed images table cleared successfully")
            } else {
                print(">>Error clearing processed images table")
            }
        } else {
            print(">>Error preparing delete statement")
        }
        sqlite3_finalize(statement)
    }
    
    public func close() {
        if let database = database {
            sqlite3_close(database)
            print(">>Database closed successfully")
        }
    }
    
    // MARK: - Database Statistics
    public func getProcessedImagesCount() -> Int {
        guard let database = database else { return 0 }
        
        let countSQL = "SELECT COUNT(*) FROM \(tableName)"
        
        var statement: OpaquePointer?
        if sqlite3_prepare_v2(database, countSQL, -1, &statement, nil) == SQLITE_OK {
            if sqlite3_step(statement) == SQLITE_ROW {
                let count = Int(sqlite3_column_int(statement, 0))
                sqlite3_finalize(statement)
                return count
            }
        } else {
            print(">>Error preparing count statement")
        }
        sqlite3_finalize(statement)
        return 0
    }
    
    public func getDatabaseSize() -> Int64 {
        let databaseURL = getDatabaseURL()
        do {
            let attributes = try FileManager.default.attributesOfItem(atPath: databaseURL.path)
            return attributes[.size] as? Int64 ?? 0
        } catch {
            print(">>Error getting database size: \(error)")
            return 0
        }
    }
} 