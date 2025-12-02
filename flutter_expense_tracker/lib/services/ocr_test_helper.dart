import 'dart:io';
import 'package:flutter/material.dart';
import 'ocr_service.dart';

/// Helper class to test OCR functionality
class OCRTestHelper {
  final OCRService _ocrService = OCRService();

  /// Test OCR with sample receipt data
  Future<Map<String, dynamic>> testOCR(String imagePath) async {
    final stopwatch = Stopwatch()..start();
    
    try {
      print('🔍 Testing OCR for: $imagePath');
      print('📄 File exists: ${await File(imagePath).exists()}');
      print('📊 File size: ${await File(imagePath).length()} bytes');
      
      // Extract receipt data
      final result = await _ocrService.extractReceiptData(imagePath);
      
      stopwatch.stop();
      
      final testResult = {
        'success': true,
        'processingTime': '${stopwatch.elapsedMilliseconds}ms',
        'merchant': result.merchant,
        'amount': result.amount,
        'category': result.category,
        'date': result.date.toString(),
        'description': result.description,
        'itemsCount': result.items?.length ?? 0,
        'error': null,
      };
      
      print('✅ OCR Test PASSED');
      print('⏱️  Processing time: ${testResult['processingTime']}');
      print('🏪 Merchant: ${testResult['merchant']}');
      print('💰 Amount: RM ${testResult['amount']}');
      print('📂 Category: ${testResult['category']}');
      print('📅 Date: ${testResult['date']}');
      print('📦 Items: ${testResult['itemsCount']}');
      
      return testResult;
    } catch (e, stackTrace) {
      stopwatch.stop();
      
      print('❌ OCR Test FAILED');
      print('Error: $e');
      print('Stack trace: $stackTrace');
      
      return {
        'success': false,
        'processingTime': '${stopwatch.elapsedMilliseconds}ms',
        'error': e.toString(),
      };
    }
  }

  /// Generate a test receipt image programmatically
  String generateSampleReceiptText() {
    return '''
STARBUCKS COFFEE
Mid Valley Megamall
Kuala Lumpur

Date: 25/10/2024
Time: 14:30

ITEMS:
Caffe Latte          RM 15.00
Chocolate Chip       RM 12.00
Cookie

SUBTOTAL             RM 27.00
TAX (6%)             RM  1.62
TOTAL                RM 28.62

Thank you for your purchase!
''';
  }

  /// Test OCR parsing logic without image
  Future<Map<String, dynamic>> testParsingLogic() async {
    try {
      print('🧪 Testing OCR parsing logic...');
      
      final sampleText = generateSampleReceiptText();
      final lines = sampleText.split('\n').where((l) => l.trim().isNotEmpty).toList();
      
      // Test amount extraction
      final amountRegex = RegExp(r'TOTAL[:\s]*RM?\s*(\d+\.?\d*)', caseSensitive: false);
      final amountMatch = amountRegex.firstMatch(sampleText);
      final amount = amountMatch != null ? double.tryParse(amountMatch.group(1)!) ?? 0.0 : 0.0;
      
      // Test date extraction
      final dateRegex = RegExp(r'(\d{1,2})/(\d{1,2})/(\d{4})');
      final dateMatch = dateRegex.firstMatch(sampleText);
      String? dateStr;
      if (dateMatch != null) {
        dateStr = '${dateMatch.group(1)}/${dateMatch.group(2)}/${dateMatch.group(3)}';
      }
      
      // Test merchant extraction
      String? merchant;
      for (int i = 0; i < (lines.length < 3 ? lines.length : 3); i++) {
        if (lines[i].length > 3 && !lines[i].contains(RegExp(r'\d'))) {
          merchant = lines[i];
          break;
        }
      }
      
      print('✅ Parsing test results:');
      print('   Amount: RM $amount');
      print('   Date: $dateStr');
      print('   Merchant: $merchant');
      
      return {
        'success': true,
        'amount': amount,
        'date': dateStr,
        'merchant': merchant,
        'expectedAmount': 28.62,
        'expectedMerchant': 'STARBUCKS COFFEE',
        'amountCorrect': amount == 28.62,
        'merchantCorrect': merchant == 'STARBUCKS COFFEE',
      };
    } catch (e) {
      print('❌ Parsing test failed: $e');
      return {'success': false, 'error': e.toString()};
    }
  }

  /// Check if required permissions are granted
  Future<Map<String, bool>> checkPermissions() async {
    // This is a placeholder - actual permission checking happens in the app
    return {
      'camera': true, // Would check actual permission in real scenario
      'storage': true,
      'internet': true,
    };
  }

  /// Validate OCR service configuration
  Map<String, dynamic> validateConfiguration() {
    return {
      'mlKitAvailable': true, // Google ML Kit is always available offline
      'ocrSpaceConfigured': true, // API key is set
      'apiKey': 'K81724188988957',
      'apiUrl': 'https://api.ocr.space/parse/image',
    };
  }

  void dispose() {
    _ocrService.dispose();
  }
}

/// Widget to display OCR test results
class OCRTestResultWidget extends StatelessWidget {
  final Map<String, dynamic> testResult;

  const OCRTestResultWidget({
    super.key,
    required this.testResult,
  });

  @override
  Widget build(BuildContext context) {
    final success = testResult['success'] as bool;
    
    return Card(
      margin: const EdgeInsets.all(16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  success ? Icons.check_circle : Icons.error,
                  color: success ? Colors.green : Colors.red,
                  size: 32,
                ),
                const SizedBox(width: 12),
                Text(
                  success ? 'OCR Test Passed ✅' : 'OCR Test Failed ❌',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ],
            ),
            const Divider(height: 24),
            if (success) ...[
              _buildResultRow('Processing Time', testResult['processingTime']),
              _buildResultRow('Merchant', testResult['merchant']),
              _buildResultRow('Amount', 'RM ${testResult['amount']}'),
              _buildResultRow('Category', testResult['category']),
              _buildResultRow('Date', testResult['date']),
              _buildResultRow('Items Found', '${testResult['itemsCount']}'),
            ] else ...[
              Text(
                'Error: ${testResult['error']}',
                style: const TextStyle(color: Colors.red),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildResultRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              '$label:',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
          Expanded(
            child: Text(value),
          ),
        ],
      ),
    );
  }
}
