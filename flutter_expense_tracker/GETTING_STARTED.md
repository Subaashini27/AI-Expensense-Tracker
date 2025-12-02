# Getting Started with Your Flutter AI Expense Tracker

## 🎯 Quick Start Guide

### Step 1: Install Flutter
1. Download Flutter SDK from https://flutter.dev/docs/get-started/install/macos
2. Extract to a folder like `/Users/your-username/development/flutter`
3. Add to your PATH:
   ```bash
   echo 'export PATH="$PATH:/Users/your-username/development/flutter/bin"' >> ~/.zshrc
   source ~/.zshrc
   ```

### Step 2: Install Development Tools
1. **Xcode** (for iOS development)
   - Install from Mac App Store
   - Run: `xcode-select --install`

2. **Android Studio** (for Android development)
   - Download from https://developer.android.com/studio
   - Install Android SDK and create an emulator

3. **VS Code** (recommended editor)
   - Install Flutter and Dart extensions

### Step 3: Verify Installation
```bash
flutter doctor
```
Fix any issues reported by flutter doctor.

### Step 4: Run the Project
```bash
cd flutter_expense_tracker
flutter pub get
flutter run
```

## 🏗️ Development Workflow

### 1. Project Structure Understanding
```
lib/
├── main.dart                 # App entry point with navigation
├── models/                   # Data structures
├── services/                 # Business logic (OCR, AI, Database)
├── providers/                # State management
├── screens/                  # Main app screens
├── widgets/                  # Reusable UI components
└── utils/                    # Theme and utilities
```

### 2. Key Features to Understand

**AI-Powered OCR Service (`lib/services/ocr_service.dart`)**
- Uses Google ML Kit for offline text recognition
- Falls back to OCR.space API for better accuracy
- Automatically extracts merchant, amount, date, and categorizes expenses

**Smart Categorization (`lib/services/ai_service.dart`)**
- AI analyzes description and amount to suggest categories
- Learns from spending patterns
- Provides financial insights and recommendations

**Local Database (`lib/services/database_service.dart`)**
- SQLite for offline-first architecture
- Stores transactions, categories, budgets, and settings
- Automatic schema management

### 3. Customization Options

**Colors and Themes (`lib/utils/theme.dart`)**
```dart
// Customize primary colors
static const Color primaryColor = Color(0xFF3B82F6);
static const Color accent = Color(0xFF10B981);
```

**Categories (`lib/services/database_service.dart`)**
```dart
// Add new default categories
Category(
  id: 'your_category',
  name: 'Your Category',
  icon: '🎯',
  color: '#FF6B6B',
  budget: 200,
),
```

**OCR API Configuration (`lib/services/ocr_service.dart`)**
```dart
// Replace with your OCR.space API key
static const String _apiKey = 'YOUR_API_KEY_HERE';
```

## 🔧 Common Customizations

### Adding New Categories
1. Edit `_insertDefaultCategories` in `database_service.dart`
2. Add new category colors in `theme.dart`
3. Update AI categorization logic in `ai_service.dart`

### Modifying OCR Behavior
1. Adjust text patterns in `ocr_service.dart`
2. Add new merchant recognition rules
3. Improve amount extraction logic

### Enhancing AI Insights
1. Add new insight types in `models/transaction.dart`
2. Implement custom logic in `ai_service.dart`
3. Update UI in `ai_insights_card.dart`

## 📱 Platform-Specific Setup

### iOS Setup
1. Open `ios/Runner.xcworkspace` in Xcode
2. Set your Team and Bundle Identifier
3. Add camera permissions to `ios/Runner/Info.plist`:
   ```xml
   <key>NSCameraUsageDescription</key>
   <string>This app needs camera access to scan receipts</string>
   ```

### Android Setup
1. Update `android/app/build.gradle` with your package name
2. Add camera permissions to `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.CAMERA" />
   ```

## 🚀 Deployment Guide

### Debug Testing
```bash
# iOS Simulator
flutter run -d ios

# Android Emulator
flutter run -d android

# Web Browser
flutter run -d chrome
```

### Release Builds
```bash
# Android APK
flutter build apk --release

# iOS (requires Xcode)
flutter build ios --release

# Web
flutter build web --release
```

## 🎨 UI Customization

### Changing Color Scheme
1. Update `AppTheme` class in `utils/theme.dart`
2. Modify category colors
3. Adjust gradient colors in dashboard

### Adding New Widgets
1. Create widget in `lib/widgets/`
2. Follow existing patterns for theming
3. Use consistent spacing and styling

### Modifying Navigation
1. Update routes in `main.dart`
2. Add new screens to the navigation structure
3. Update bottom navigation bar

## 📊 Adding Analytics

### Chart Integration
The project includes FL Chart for analytics. To add charts:

1. Install additional dependencies:
   ```yaml
   dependencies:
     fl_chart: ^0.68.0
   ```

2. Create chart widgets in `lib/widgets/charts/`
3. Implement in analytics screen

### Data Export
For PDF generation:
```dart
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
```

## 🔒 Security Considerations

### API Keys
- Store OCR API keys securely
- Use environment variables for production
- Implement rate limiting

### Data Privacy
- All data stored locally by default
- Implement data encryption if needed
- Add data export/import features

## 🧪 Testing Strategy

### Unit Tests
```bash
flutter test
```

### Widget Tests
```dart
testWidgets('Transaction form test', (WidgetTester tester) async {
  await tester.pumpWidget(MyApp());
  // Add test logic
});
```

### Integration Tests
```bash
flutter drive --target=test_driver/app.dart
```

## 📈 Performance Tips

1. **Image Optimization**
   - Compress images before OCR processing
   - Cache processed results
   - Implement pagination for large lists

2. **Database Optimization**
   - Use indexed queries
   - Implement data archiving
   - Regular cleanup of old data

3. **State Management**
   - Use Provider for efficient updates
   - Implement proper disposal
   - Minimize widget rebuilds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 🆘 Troubleshooting

### Common Issues

**Flutter Doctor Issues**
- Install missing dependencies
- Update Xcode/Android Studio
- Accept Android licenses: `flutter doctor --android-licenses`

**Camera/OCR Not Working**
- Check device permissions
- Test on physical device for camera
- Verify API keys and network connectivity

**Build Failures**
- Run `flutter clean`
- Delete `pubspec.lock` and run `flutter pub get`
- Check platform-specific requirements

**Performance Issues**
- Enable performance overlay: `flutter run --profile`
- Use const constructors
- Optimize image handling

### Getting Help
- Check Flutter documentation: https://flutter.dev/docs
- Join Flutter community: https://flutter.dev/community
- Stack Overflow: Tag your questions with `flutter`

---

## 🎉 Next Steps

1. **Complete the setup** following this guide
2. **Run the app** and explore the features
3. **Customize** colors, categories, and UI to your liking
4. **Add advanced features** like charts, budgeting, or cloud sync
5. **Deploy** to app stores or web hosting

**Happy coding with Flutter! 🚀**

Your cross-platform AI expense tracker is ready to be customized and deployed!
