#!/usr/bin/env bash
# Generates app icon sizes for iOS and Android from assets/icon-flat.png (1024x1024)
set -e

SRC="assets/icon-flat.png"
IOS_DIR="ios/NewsReader/Images.xcassets/AppIcon.appiconset"
ANDROID_DIR="android/app/src/main/res"

if [ ! -f "$SRC" ]; then
  echo "Error: $SRC not found."
  echo "Place your 1024x1024 PNG at assets/icon-flat.png and re-run this script."
  exit 1
fi

# Detect available resize tool
if command -v magick &>/dev/null; then
  resize() { magick "$SRC" -resize "${1}x${1}!" "$2"; }
elif command -v convert &>/dev/null; then
  resize() { convert "$SRC" -resize "${1}x${1}!" "$2"; }
elif command -v sips &>/dev/null; then
  resize() { sips -z "$1" "$1" "$SRC" --out "$2" >/dev/null; }
else
  echo "Error: No image tool found. Install ImageMagick (brew install imagemagick) or run on macOS."
  exit 1
fi

# Strip alpha channel — iOS app icons must be fully opaque (no transparency).
echo "Flattening alpha channel on source image..."
magick "$SRC" -background white -alpha remove -alpha off "$SRC"

echo "Generating iOS icons..."
mkdir -p "$IOS_DIR"

resize 40   "$IOS_DIR/icon-40.png"   # 20x20 @2x
resize 60   "$IOS_DIR/icon-60.png"   # 20x20 @3x
resize 58   "$IOS_DIR/icon-58.png"   # 29x29 @2x
resize 87   "$IOS_DIR/icon-87.png"   # 29x29 @3x
resize 80   "$IOS_DIR/icon-80.png"   # 40x40 @2x
resize 120  "$IOS_DIR/icon-120.png"  # 40x40 @3x and 60x60 @2x
resize 180  "$IOS_DIR/icon-180.png"  # 60x60 @3x
resize 152  "$IOS_DIR/icon-152.png"  # ipad 76x76 @2x
resize 167  "$IOS_DIR/icon-167.png"  # ipad 83.5x83.5 @2x
resize 1024 "$IOS_DIR/icon-1024.png" # App Store / ios-marketing

cat > "$IOS_DIR/Contents.json" << 'EOF'
{
  "images" : [
    {
      "filename" : "icon-40.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "20x20"
    },
    {
      "filename" : "icon-60.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "20x20"
    },
    {
      "filename" : "icon-58.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "29x29"
    },
    {
      "filename" : "icon-87.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "29x29"
    },
    {
      "filename" : "icon-80.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "40x40"
    },
    {
      "filename" : "icon-120.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "40x40"
    },
    {
      "filename" : "icon-120.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "60x60"
    },
    {
      "filename" : "icon-180.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "60x60"
    },
    {
      "filename" : "icon-152.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "76x76"
    },
    {
      "filename" : "icon-167.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "83.5x83.5"
    },
    {
      "filename" : "icon-1024.png",
      "idiom" : "ios-marketing",
      "scale" : "1x",
      "size" : "1024x1024"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
EOF

echo "  Done: $IOS_DIR"

echo "Generating Android icons..."

for density_size in "mdpi:48" "hdpi:72" "xhdpi:96" "xxhdpi:144" "xxxhdpi:192"; do
  density="${density_size%%:*}"
  size="${density_size##*:}"
  dir="$ANDROID_DIR/mipmap-$density"
  mkdir -p "$dir"
  resize "$size" "$dir/ic_launcher.png"
  cp "$dir/ic_launcher.png" "$dir/ic_launcher_round.png"
  echo "  mipmap-$density (${size}x${size}px)"
done

echo ""
echo "App icons generated successfully."
echo ""
echo "Next steps:"
echo "  1. npm install react-native-bootsplash"
echo "  2. cd ios && bundle exec pod install && cd .."
echo "  3. npx react-native-bootsplash generate assets/icon-flat.png \\"
echo "       --platforms=android,ios --background=#ffffff --logo-width=200"
