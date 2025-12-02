import 'dart:io';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import '../models/ocr_result.dart';

/// OCRService handles receipt scanning with support for:
/// - Single image capture (standard receipts)
/// - Multiple image capture (long receipts)
/// - High-resolution processing for better accuracy
class OCRService {
  static const String _ocrSpaceApiUrl = 'https://api.ocr.space/parse/image';
  static const String _apiKey = 'K81724188988957'; // Free API key

  final TextRecognizer _textRecognizer = TextRecognizer();

  /// Extract receipt data using Google ML Kit (offline) first, 
  /// fallback to OCR.space API if needed
  Future<OCRResult> extractReceiptData(String imagePath) async {
    try {
      // Try Google ML Kit first (offline, fast)
      final mlKitResult = await _extractWithMLKit(imagePath);
      if (mlKitResult != null) {
        return mlKitResult;
      }

      // Fallback to OCR.space API (online, more accurate)
      return await _extractWithOCRSpace(imagePath);
    } catch (e) {
      throw Exception('Failed to process receipt: $e');
    }
  }

  /// Extract receipt data from MULTIPLE images (for long receipts)
  /// Combines text from all images and parses as one receipt
  Future<OCRResult> extractFromMultipleImages(List<String> imagePaths) async {
    if (imagePaths.isEmpty) {
      throw Exception('No images provided');
    }

    if (imagePaths.length == 1) {
      return extractReceiptData(imagePaths.first);
    }

    // Extract text from all images
    final allTexts = <String>[];
    
    for (final path in imagePaths) {
      try {
        final inputImage = InputImage.fromFilePath(path);
        final recognizedText = await _textRecognizer.processImage(inputImage);
        if (recognizedText.text.isNotEmpty) {
          allTexts.add(recognizedText.text);
        }
      } catch (e) {
        print('Failed to process image $path: $e');
      }
    }

    if (allTexts.isEmpty) {
      throw Exception('Could not extract text from any images');
    }

    // Combine all text and parse
    final combinedText = allTexts.join('\n');
    return _parseReceiptText(combinedText);
  }

  /// Extract text using Google ML Kit (offline)
  Future<OCRResult?> _extractWithMLKit(String imagePath) async {
    try {
      final inputImage = InputImage.fromFilePath(imagePath);
      final recognizedText = await _textRecognizer.processImage(inputImage);
      
      if (recognizedText.text.isEmpty) {
        return null;
      }

      return _parseReceiptText(recognizedText.text);
    } catch (e) {
      print('ML Kit OCR failed: $e');
      return null;
    }
  }

  /// Extract text using OCR.space API (online)
  Future<OCRResult> _extractWithOCRSpace(String imagePath) async {
    try {
      final bytes = await File(imagePath).readAsBytes();
      final base64Image = base64Encode(bytes);

      final response = await http.post(
        Uri.parse(_ocrSpaceApiUrl),
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: {
          'apikey': _apiKey,
          'language': 'eng',
          'isOverlayRequired': 'false',
          'filetype': 'auto',
          'base64Image': 'data:image/jpeg;base64,$base64Image',
        },
      );

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        if (data['ParsedResults'] != null && data['ParsedResults'].isNotEmpty) {
          final extractedText = data['ParsedResults'][0]['ParsedText'];
          return _parseReceiptText(extractedText);
        }
      }

      throw Exception('No text detected in image');
    } catch (e) {
      throw Exception('OCR processing failed: $e');
    }
  }

  /// Parse extracted text into structured data
  OCRResult _parseReceiptText(String text) {
    final lines = text.split('\n').where((line) => line.trim().isNotEmpty).toList();
    
    final merchant = _extractMerchant(lines);
    final amount = _extractAmount(lines);
    final date = _extractDate(lines);
    final category = _determineCategory(merchant, lines);
    final items = _extractItems(lines);

    return OCRResult(
      description: '$merchant - Receipt',
      amount: amount,
      category: category,
      date: date,
      merchant: merchant,
      items: items,
    );
  }

  /// Extract merchant name from receipt
  String _extractMerchant(List<String> lines) {
    // Look for merchant name in first few lines
    for (int i = 0; i < (lines.length < 5 ? lines.length : 5); i++) {
      final line = lines[i].trim();
      if (line.length > 2 && 
          !line.contains(RegExp(r'\d{2}/\d{2}/\d{4}')) && // Not a date
          !line.contains(RegExp(r'RM\s*\d+')) && // Not an amount
          !line.toLowerCase().contains('receipt') &&
          !line.toLowerCase().contains('tax')) {
        return line;
      }
    }
    return 'Unknown Merchant';
  }

  /// Extract total amount from receipt
  double _extractAmount(List<String> lines) {
    final totalPatterns = [
      RegExp(r'TOTAL[:\s]*RM?\s*(\d+\.?\d*)', caseSensitive: false),
      RegExp(r'GRAND TOTAL[:\s]*RM?\s*(\d+\.?\d*)', caseSensitive: false),
      RegExp(r'AMOUNT[:\s]*RM?\s*(\d+\.?\d*)', caseSensitive: false),
      RegExp(r'RM\s*(\d+\.?\d*)', caseSensitive: false),
    ];

    for (final line in lines) {
      for (final pattern in totalPatterns) {
        final match = pattern.firstMatch(line);
        if (match != null) {
          return double.tryParse(match.group(1)!) ?? 0.0;
        }
      }
    }

    // Look for the highest number as fallback
    double highestAmount = 0.0;
    for (final line in lines) {
      final numbers = RegExp(r'\d+\.?\d*').allMatches(line);
      for (final match in numbers) {
        final amount = double.tryParse(match.group(0)!) ?? 0.0;
        if (amount > highestAmount) {
          highestAmount = amount;
        }
      }
    }

    return highestAmount;
  }

  /// Extract date from receipt
  DateTime _extractDate(List<String> lines) {
    final datePatterns = [
      RegExp(r'(\d{1,2})/(\d{1,2})/(\d{4})'),
      RegExp(r'(\d{1,2})-(\d{1,2})-(\d{4})'),
      RegExp(r'(\d{4})-(\d{1,2})-(\d{1,2})'),
    ];

    for (final line in lines) {
      for (final pattern in datePatterns) {
        final match = pattern.firstMatch(line);
        if (match != null) {
          try {
            final day = int.parse(match.group(1)!);
            final month = int.parse(match.group(2)!);
            final year = int.parse(match.group(3)!);
            return DateTime(year, month, day);
          } catch (e) {
            continue;
          }
        }
      }
    }

    return DateTime.now(); // Fallback to current date
  }

  /// Determine category based on merchant and content
  String _determineCategory(String merchant, List<String> lines) {
    final merchantLower = merchant.toLowerCase();
    final text = lines.join(' ').toLowerCase();

    // Food & Dining
    if (merchantLower.contains('starbucks') || 
        merchantLower.contains('mcdonald') || 
        merchantLower.contains('kfc') ||
        merchantLower.contains('pizza') ||
        text.contains('restaurant') ||
        text.contains('cafe') ||
        text.contains('food')) {
      return 'Food & Dining';
    }

    // Groceries
    if (merchantLower.contains('aeon') || 
        merchantLower.contains('tesco') || 
        merchantLower.contains('giant') ||
        merchantLower.contains('walmart') ||
        text.contains('grocery') ||
        text.contains('supermarket')) {
      return 'Groceries';
    }

    // Transportation
    if (merchantLower.contains('petronas') || 
        merchantLower.contains('shell') ||
        merchantLower.contains('mobil') ||
        text.contains('fuel') ||
        text.contains('gas') ||
        text.contains('petrol')) {
      return 'Transportation';
    }

    // Shopping
    if (text.contains('clothing') || 
        text.contains('shoes') ||
        text.contains('electronics') ||
        merchantLower.contains('mall') ||
        merchantLower.contains('store')) {
      return 'Shopping';
    }

    // Healthcare
    if (merchantLower.contains('pharmacy') ||
        merchantLower.contains('clinic') ||
        merchantLower.contains('hospital') ||
        text.contains('medicine') ||
        text.contains('medical')) {
      return 'Healthcare';
    }

    return 'Other';
  }

  /// Extract individual items from receipt
  List<ReceiptItem> _extractItems(List<String> lines) {
    final items = <ReceiptItem>[];
    
    for (final line in lines) {
      // Look for item patterns (item name followed by price)
      final itemMatch = RegExp(r'^(.+?)\s+RM?\s*(\d+\.?\d*)$', caseSensitive: false)
          .firstMatch(line);
      
      if (itemMatch != null) {
        final name = itemMatch.group(1)!.trim();
        final price = double.tryParse(itemMatch.group(2)!) ?? 0.0;
        
        if (name.isNotEmpty && price > 0) {
          items.add(ReceiptItem(name: name, price: price));
        }
      }
    }

    return items;
  }

  /// Dispose resources
  void dispose() {
    _textRecognizer.close();
  }
}
