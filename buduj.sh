#!/bin/bash
# Budowanie bez Gradle i Android Studio. Potrzebne: JDK 17+, zip oraz zmienne:
#   SDK      folder build-tools, np. ~/Android/Sdk/build-tools/36.0.0
#   JAR      android.jar, np. ~/Android/Sdk/platforms/android-36/android.jar
#   KEY      plik klucza podpisu, KEYPASS hasło do niego
# Nowy klucz: keytool -genkeypair -keystore moj.jks -alias paso -keyalg RSA -keysize 2048 -validity 12000
set -e
cd "$(dirname "$0")"; rm -rf build; mkdir -p build/gen build/cls build/dex
"$SDK/aapt2" compile --dir res -o build/res.zip
"$SDK/aapt2" link -o build/a.apk -I "$JAR" --manifest AndroidManifest.xml --java build/gen -A assets --auto-add-overlay build/res.zip
javac -nowarn -source 17 -target 17 -classpath "$JAR" -d build/cls $(find src build/gen -name '*.java')
"$SDK/d8" --release --min-api 26 --lib "$JAR" --output build/dex $(find build/cls -name '*.class')
(cd build/dex && zip -q -u ../a.apk classes.dex)
"$SDK/zipalign" -f 4 build/a.apk build/b.apk
"$SDK/apksigner" sign --ks "$KEY" --ks-pass "pass:$KEYPASS" --out build/Paso-a-Paso.apk build/b.apk
"$SDK/apksigner" verify --print-certs build/Paso-a-Paso.apk | head -2
