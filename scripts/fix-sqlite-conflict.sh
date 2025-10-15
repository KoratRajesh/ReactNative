#!/bin/bash

# Fix SQLite conflict between expo-sqlite and EmbraceIO/GRDB
# This script should be run after pod install

echo "🔧 Fixing SQLite conflict between expo-sqlite and EmbraceIO..."

# Check if GRDB framework exists
if [ ! -d "ios/Pods/EmbraceIO/xcframeworks/GRDB.xcframework" ]; then
    echo "❌ GRDB framework not found. Make sure EmbraceIO is installed."
    exit 1
fi

# Check if Expo SQLite header exists
if [ ! -f "node_modules/expo-sqlite/ios/sqlite3.h" ]; then
    echo "❌ Expo SQLite header not found. Make sure expo-sqlite is installed."
    exit 1
fi

# 1. Copy Expo SQLite header to all GRDB directories
echo "📋 Copying Expo SQLite header to GRDB frameworks..."
find ios/Pods/EmbraceIO/xcframeworks/GRDB.xcframework -name "grdb_config.h" -exec dirname {} \; | xargs -I {} cp node_modules/expo-sqlite/ios/sqlite3.h {}

# 2. Update function names in GRDB config files
echo "🔄 Updating SQLite function names in GRDB config..."
find ios/Pods/EmbraceIO/xcframeworks/GRDB.xcframework -name "grdb_config.h" -exec sed -i '' 's/sqlite3_config/exsqlite3_config/g' {} \;
find ios/Pods/EmbraceIO/xcframeworks/GRDB.xcframework -name "grdb_config.h" -exec sed -i '' 's/sqlite3_db_config/exsqlite3_db_config/g' {} \;

# 3. Update include statements to use local header
echo "📝 Updating include statements..."
find ios/Pods/EmbraceIO/xcframeworks/GRDB.xcframework -name "grdb_config.h" -exec sed -i '' 's/#include <sqlite3.h>/#include "sqlite3.h"/g' {} \;

echo "✅ SQLite conflict fix applied successfully!"
echo "🎉 You can now build your iOS project without SQLite conflicts."
