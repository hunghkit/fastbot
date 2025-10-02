#!/bin/bash

echo "🔧 Fixing Xcode project settings for duplicate symbols..."

PROJECT_FILE="/Users/hunghk/Downloads/fastbot-develop/ios/fastbot.xcodeproj/project.pbxproj"

if [ -f "$PROJECT_FILE" ]; then
    # Backup original
    cp "$PROJECT_FILE" "$PROJECT_FILE.backup"

    # Add linker flags to handle duplicate symbols
    sed -i '' 's/OTHER_LDFLAGS = (/OTHER_LDFLAGS = (\
				"-Wl,-allow_duplicate_symbols",/g' "$PROJECT_FILE"

    # Set optimization level
    sed -i '' 's/GCC_OPTIMIZATION_LEVEL = 0;/GCC_OPTIMIZATION_LEVEL = s;/g' "$PROJECT_FILE"

    # Enable dead code stripping
    sed -i '' 's/DEAD_CODE_STRIPPING = NO;/DEAD_CODE_STRIPPING = YES;/g' "$PROJECT_FILE"

    echo "✅ Xcode project settings updated"
    echo "💡 If build still fails, restore with: cp $PROJECT_FILE.backup $PROJECT_FILE"
else
    echo "❌ Xcode project file not found"
    exit 1
fi
