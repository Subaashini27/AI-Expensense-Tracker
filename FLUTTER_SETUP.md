# Flutter Installation Guide for macOS

## Manual Installation Steps

Since the automated download is having issues, please follow these manual steps:

### Step 1: Download Flutter SDK Manually

1. Open your web browser and go to: https://flutter.dev/docs/get-started/install/macos
2. Click on "Download Flutter SDK" 
3. Download the **Flutter SDK for macOS** (choose the appropriate version for your Mac):
   - For Apple Silicon (M1/M2): `flutter_macos_arm64_X.X.X-stable.tar.xz`
   - For Intel Macs: `flutter_macos_X.X.X-stable.tar.xz`
4. Save it to `/Users/subaashinimohanasundaram/Downloads/`

### Step 2: Extract Flutter SDK

Open Terminal and run:

```bash
# Navigate to Downloads
cd /Users/subaashinimohanasundaram/Downloads/

# Extract the Flutter SDK (replace X.X.X with actual version number)
tar xf flutter_macos_*-stable.tar.xz

# Verify extraction
ls -la flutter/
```

### Step 3: Add Flutter to PATH

```bash
# Add Flutter to your PATH
echo 'export PATH="$PATH:/Users/subaashinimohanasundaram/Downloads/flutter/bin"' >> ~/.zshrc

# Reload your shell configuration
source ~/.zshrc

# Verify Flutter installation
flutter --version
```

### Step 4: Run Flutter Doctor

```bash
flutter doctor
```

This will check your system and show what needs to be installed.

### Step 5: Install Additional Requirements

Based on flutter doctor output, you may need to install:

**For iOS Development:**
```bash
# Install Xcode from Mac App Store
# Install Xcode command line tools
sudo xcode-select --install

# Accept Xcode license
sudo xcodebuild -license accept
```

**For Android Development:**
1. Install Android Studio from: https://developer.android.com/studio
2. Open Android Studio and install:
   - Android SDK
   - Android SDK Platform-Tools
   - Android SDK Build-Tools
3. Create an Android Virtual Device (AVD)

### Step 6: Test Your Flutter Project

Once Flutter is installed:

```bash
# Navigate to your Flutter project
cd /Users/subaashinimohanasundaram/AI-Expensense-Tracker/flutter_expense_tracker

# Get project dependencies
flutter pub get

# Run flutter doctor to check everything is working
flutter doctor

# Run the app
flutter run
```

## Alternative: Quick Setup Script

If you prefer, create and run this script:

```bash
#!/bin/bash
# Save this as setup_flutter.sh and run: bash setup_flutter.sh

cd /Users/subaashinimohanasundaram/Downloads/

# Download Flutter (you might need to update the version number)
curl -O https://storage.googleapis.com/flutter_infra_release/releases/stable/macos/flutter_macos_3.24.3-stable.tar.xz

# Extract
tar xf flutter_macos_3.24.3-stable.tar.xz

# Add to PATH
echo 'export PATH="$PATH:/Users/subaashinimohanasundaram/Downloads/flutter/bin"' >> ~/.zshrc

# Reload shell
source ~/.zshrc

echo "Flutter installation complete! Run 'flutter doctor' to verify."
```

## Troubleshooting

**If you get "flutter: command not found":**
1. Make sure the flutter folder was extracted correctly
2. Check that the PATH was added: `echo $PATH | grep flutter`
3. Restart your terminal

**If flutter doctor shows issues:**
- Install missing components as suggested
- For Xcode issues: Open Xcode and accept all licenses
- For Android issues: Open Android Studio and follow setup wizard

## Next Steps

Once Flutter is working:

1. Navigate to your project: `cd /Users/subaashinimohanasundaram/AI-Expensense-Tracker/flutter_expense_tracker`
2. Install dependencies: `flutter pub get`
3. Run the app: `flutter run`

You can choose your target device:
- For iOS Simulator: `flutter run -d ios`
- For Android Emulator: `flutter run -d android`
- For Web Browser: `flutter run -d chrome`

**Let me know once you have Flutter installed and we can run your AI expense tracker app!**
