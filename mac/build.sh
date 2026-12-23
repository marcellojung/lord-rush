#!/bin/zsh
# 로드 러시.app 빌드: ./mac/build.sh
set -e
cd "$(dirname "$0")/.."
APP="로드 러시.app"
if command -v node >/dev/null; then for f in web/js/*.js; do node --check "$f"; done; fi
rm -rf "$APP"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
# 애플 실리콘과 인텔 맥 모두, macOS 13 부터
TMP=$(mktemp -d); for a in arm64 x86_64; do swiftc -O -swift-version 5 -target $a-apple-macos13.0 mac/main.swift -o "$TMP/$a" & done; wait
lipo -create "$TMP/arm64" "$TMP/x86_64" -o "$APP/Contents/MacOS/LordRush"
cp -R web "$APP/Contents/Resources/web"
if [[ -f mac/icon.png ]]; then
  SET=$(mktemp -d)/icon.iconset; mkdir -p "$SET"
  for s in 16 32 128 256 512; do
    sips -z $s $s mac/icon.png --out "$SET/icon_${s}x${s}.png" >/dev/null
    sips -z $((s*2)) $((s*2)) mac/icon.png --out "$SET/icon_${s}x${s}@2x.png" >/dev/null
  done
  iconutil -c icns "$SET" -o "$APP/Contents/Resources/icon.icns"
fi
cat > "$APP/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>로드 러시</string><key>CFBundleDisplayName</key><string>로드 러시</string>
<key>CFBundleIdentifier</key><string>local.game.lordrush</string><key>CFBundleExecutable</key><string>LordRush</string>
<key>CFBundleIconFile</key><string>icon</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.1.0</string><key>CFBundleVersion</key><string>2</string>
<key>LSMinimumSystemVersion</key><string>13.0</string><key>NSHighResolutionCapable</key><true/>
<key>LSApplicationCategoryType</key><string>public.app-category.strategy-games</string>
</dict></plist>
P
codesign --force --deep -s - "$APP"
echo "완성: $PWD/$APP"
