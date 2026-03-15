#!/bin/bash

set -ex

#
# ATTENTION
#
# $ npm run mas
# OR
# $ DEBUG=electron-packager,electron-builder,electron-osx-sign* npm run mas
#
# BUT NOT
# $ DEBUG=electron-packager,electron-builder,electron-osx-sign* ./script/mas.sh
#

# App Store does not allow the word "demos" in the app's name
APP="$npm_package_productName"
APP_PATH="./out/$APP-mas-x64/$APP.app"
RESULT_PATH="./out/$APP.pkg"

APP_KEY="3rd Party Mac Developer Application: Kevin Campion (6V4A7M76AW)"
#APP_KEY="Developer ID Application: Kevin Campion (6V4A7M76AW)"
#APP_KEY="Mac Developer: Kevin Campion (97NJ3VN4V6)"

INSTALLER_KEY="3rd Party Mac Developer Installer: Kevin Campion (6V4A7M76AW)"
#INSTALLER_KEY="Developer ID Installer: Kevin Campion (6V4A7M76AW)"
#FRAMEWORKS_PATH="$APP_PATH/Contents/Frameworks"

INFO_PLIST="./resources/mac/Info.plist"
CHILD_PLIST="./resources/mac/child.plist"
PARENT_PLIST="./resources/mac/parent.plist"

#PROVISION_PROFILE="./resources/mac/Mac_Development__Alkaine_Wildcard.provisionprofile"
PROVISION_PROFILE="./resources/mac/Mac_Production__Http_Benchmark.provisionprofile"

rm -Rf ./out/"$APP"-mas-x64
rm -f ./out/"$APP".pkg

./node_modules/.bin/electron-packager ./dist \
  "$APP" \
  --asar \
  --overwrite \
  --platform=mas \
  --appBundleId="$npm_package_build_appId" \
  --appVersion="$npm_package_version" \
  --electronVersion="2.0.7" \
  --arch=x64 \
  --icon="./resources/app-icon/mac/Icon.icns" \
  --prune=true \
  --out=out \
  --extendInfo="$INFO_PLIST"

  #--app-category-type="$npm_package_build_mas_category" \
  #--osxSign.type="$npm_package_build_mas_type" \
  #--osxSign.entitlements="$PARENT_PLIST" \
  #--osxSign.entitlements-inherit="$CHILD_PLIST" \
  #--osxSign.provisioning-profile="$PROVISION_PROFILE"

#productbuild --component "$APP_PATH" /Applications --sign "$INSTALLER_KEY" "$RESULT_PATH"

# --buildVersion="$npm_package_version" \
# --appVersion="$npm_package_version" \
#  --osxSign.type=distribution \
#  --osxSign.entitlements="$PARENT_PLIST" \
#  --osxSign.entitlements-inherit="$CHILD_PLIST" \
#  --osxSign.provisioning-profile="./resources/mac/provisioning/XC_OSX_.provisionprofile"

# From https://mintkit.net/electron-userland/electron-osx-sign/guide/
#electron-osx-sign "/Users/kevincampion/Documents/Projects/Http Benchmark/out/Http Benchmark-mas-x64/Http Benchmark.app" --platform=mas --type=distribution --identity="3rd Party Mac Developer Application: Kevin Campion (6V4A7M76AW)" --entitlements="./resources/mac/parent.plist" --provisioning-profile="./resources/mac/provisioning/XC_OSX_.provisionprofile"

#electron-osx-sign "$APP_PATH" --entitlements="$PARENT_PLIST" --entitlements-inherit="$CHILD_PLIST" --platform=mas
#electron-osx-sign "$APP_PATH" --platform=darwin --type=development --entitlements="$PARENT_PLIST" --entitlements-inherit="$CHILD_PLIST" --provisioning-profile="./resources/mac/provisioning/Developer.provisionprofile"
#electron-osx-sign "$APP_PATH" --platform=mas --type=development --entitlements="$PARENT_PLIST" --provisioning-profile="./resources/mac/provisioning/Developer.provisionprofile"

./node_modules/.bin/electron-osx-sign "$APP_PATH" \
    --platform=mas \
    --type="distribution" \
    --identity="$APP_KEY" \
    --entitlements="$PARENT_PLIST" \
    --provisioning-profile="$PROVISION_PROFILE"

productbuild --component "$APP_PATH" /Applications --sign "$INSTALLER_KEY" "$RESULT_PATH"



#APP_ENTITLEMENTS="./resources/mac/mas.entitlements"
#INHERIT_ENTITLEMENTS="./resources/mac/mas.inherit.entitlements"
#FRAMEWORKS_PATH="$APP_PATH/Contents/Frameworks"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/Electron Framework.framework/Versions/A/Electron Framework"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/Electron Framework.framework/Versions/A/Libraries/libffmpeg.dylib"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/Electron Framework.framework/Versions/A/Libraries/libnode.dylib"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/Electron Framework.framework"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/$APP Helper.app/Contents/MacOS/$APP Helper"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/$APP Helper.app/"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/$APP Helper EH.app/Contents/MacOS/$APP Helper EH"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/$APP Helper EH.app/"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/$APP Helper NP.app/Contents/MacOS/$APP Helper NP"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$FRAMEWORKS_PATH/$APP Helper NP.app/"
#codesign --sign "$APP_KEY" --force --entitlements "$INHERIT_ENTITLEMENTS" "$APP_PATH/Contents/MacOS/$APP"
#codesign -s "$APP_KEY" --force --entitlements "$APP_ENTITLEMENTS" "$APP_PATH"
