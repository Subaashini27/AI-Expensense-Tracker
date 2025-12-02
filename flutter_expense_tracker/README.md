# AI Expense Tracker - Flutter Cross-Platform App

## 🚀 Project Overview

This is a comprehensive AI-powered expense tracking application built with Flutter, featuring:

- **OCR Receipt Scanning** - Extract data from receipts using camera or gallery
- **AI-Powered Categorization** - Smart expense categorization based on description and amount
- **Cross-Platform Support** - iOS, Android, and Web
- **Offline-First Architecture** - Works without internet connection
- **Beautiful Material 3 Design** - Modern and intuitive user interface
- **Advanced Analytics** - Spending insights with charts and trends
- **Smart Insights** - AI-generated financial recommendations

## 📱 Features

### Core Features
- ✅ Add expenses manually or via receipt scanning
- ✅ AI-powered smart categorization
- ✅ Multiple input methods (manual, OCR, quick suggestions)
- ✅ Offline data storage with SQLite
- ✅ Dark/Light theme support
- ✅ Multi-currency support
- ✅ Export data to PDF

### AI Features
- 🤖 Receipt OCR with Google ML Kit + OCR.space fallback
- 🧠 Smart expense categorization
- 💡 Personalized financial insights
- 📊 Spending pattern analysis
- 🎯 Budget recommendations

## 🛠️ Setup Instructions

### Prerequisites

1. **Install Flutter SDK**
   ```bash
   # Download from https://flutter.dev/docs/get-started/install
   # Add to your PATH
   export PATH="$PATH:[PATH_TO_FLUTTER_GIT_DIRECTORY]/flutter/bin"
   ```

2. **Install Dependencies**
   - **Xcode** (for iOS development)
   - **Android Studio** (for Android development)
   - **VS Code** with Flutter extension

3. **Verify Installation**
   ```bash
   flutter doctor
   ```

### Project Setup

1. **Navigate to the Flutter project directory**
   ```bash
   cd flutter_expense_tracker
   ```

2. **Install dependencies**
   ```bash
   flutter pub get
   ```

3. **Run the app**
   ```bash
   # For iOS simulator
   flutter run -d ios
   
   # For Android emulator
   flutter run -d android
   
   # For web
   flutter run -d chrome
   ```

## 🏗️ Project Structure

```
lib/
├── main.dart                 # App entry point
├── models/                   # Data models
│   ├── transaction.dart
│   └── ocr_result.dart
├── services/                 # Business logic
│   ├── database_service.dart
│   ├── ocr_service.dart
│   └── ai_service.dart
├── providers/                # State management
│   ├── transaction_provider.dart
│   └── settings_provider.dart
├── screens/                  # UI screens
│   ├── home_screen.dart
│   ├── add_expense_screen.dart
│   ├── analytics_screen.dart
│   └── settings_screen.dart
├── widgets/                  # Reusable components
│   ├── dashboard_header.dart
│   ├── stats_cards.dart
│   ├── quick_actions.dart
│   └── category_selector.dart
└── utils/                    # Utilities
    └── theme.dart
```

## 🔧 Configuration

### OCR Service Setup

The app uses two OCR services for better accuracy:

1. **Google ML Kit** (Primary - Offline)
   - No setup required
   - Works offline
   - Good for basic text recognition

2. **OCR.space API** (Fallback - Online)
   - Free tier: 25,000 requests/month
   - Replace API key in `lib/services/ocr_service.dart`
   - Get your free API key at: https://ocr.space/ocrapi

### Database

- Uses SQLite for local storage
- Automatic database initialization
- Schema migrations supported

## 📊 Key Differences from React Native Version

| Feature | React Native | Flutter |
|---------|-------------|---------|
| **Language** | TypeScript/JavaScript | Dart |
| **UI Framework** | React Native | Flutter Widgets |
| **Navigation** | React Navigation | GoRouter |
| **State Management** | Context/Redux | Provider |
| **Database** | AsyncStorage/SQLite | sqflite |
| **OCR** | Expo Camera + APIs | Google ML Kit + APIs |
| **Charts** | React Native Charts | FL Chart |
| **PDF Generation** | react-native-html-to-pdf | pdf package |

## 🚀 Deployment

### Android Deployment

1. **Build APK**
   ```bash
   flutter build apk --release
   ```

2. **Build App Bundle** (for Google Play Store)
   ```bash
   flutter build appbundle --release
   ```

### iOS Deployment

1. **Build iOS**
   ```bash
   flutter build ios --release
   ```

2. **Archive in Xcode** for App Store submission

### Web Deployment

1. **Build Web**
   ```bash
   flutter build web --release
   ```

2. **Deploy to hosting service** (Firebase Hosting, Netlify, etc.)

## 🧪 Testing

```bash
# Run tests
flutter test

# Run integration tests
flutter drive --target=test_driver/app.dart
```

## 🔮 Future Enhancements

- [ ] Biometric authentication
- [ ] Cloud synchronization
- [ ] Budgeting with alerts
- [ ] Bill reminders
- [ ] Investment tracking
- [ ] Subscription management
- [ ] Receipt search and filtering
- [ ] Export to various formats (CSV, Excel)
- [ ] Multi-language support
- [ ] Voice input for expenses
- [ ] Geolocation-based categorization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Flutter doctor issues**
   - Follow the Flutter installation guide
   - Ensure all dependencies are installed

2. **OCR not working**
   - Check camera permissions
   - Verify OCR.space API key
   - Test with good quality receipt images

3. **Database issues**
   - Clear app data and restart
   - Check file permissions

4. **Build failures**
   - Run `flutter clean`
   - Run `flutter pub get`
   - Check platform-specific requirements

### Performance Tips

- Use `const` constructors where possible
- Implement proper widget disposal
- Optimize image handling for OCR
- Use pagination for large transaction lists

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the Flutter documentation
- Join the Flutter community Discord

---

**Happy Coding! 🎉**

This Flutter app provides a robust, cross-platform solution for expense tracking with advanced AI features, making it a powerful alternative to the React Native version.
