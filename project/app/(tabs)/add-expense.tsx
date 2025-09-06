import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Camera, Zap, Clock, Receipt, Upload, Edit3, Scan, CheckCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { theme } from '@/styles/theme';
import DataService from '@/services/dataService';
import AIService from '@/services/aiService';
import { FreeOCRService } from '@/services/freeOCRService';

interface QuickSuggestion {
  description: string;
  amount: number;
  frequency: number;
}

export default function AddExpenseScreen() {
  const [step, setStep] = useState<'method' | 'category' | 'details' | 'receipt'>('method');
  const [entryMethod, setEntryMethod] = useState<'manual' | 'receipt'>('manual');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [quickSuggestions, setQuickSuggestions] = useState<QuickSuggestion[]>([]);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);

  const categories = [
    { name: 'Food & Dining', icon: '🍽️', color: '#f97316', keywords: ['restaurant', 'food', 'dining', 'cafe', 'starbucks', 'mcdonald'] },
    { name: 'Transportation', icon: '🚗', color: '#3b82f6', keywords: ['grab', 'taxi', 'fuel', 'petrol', 'parking', 'uber'] },
    { name: 'Shopping', icon: '🛍️', color: '#ec4899', keywords: ['shopping', 'mall', 'online', 'lazada', 'shopee', 'clothes'] },
    { name: 'Groceries', icon: '🛒', color: '#10b981', keywords: ['grocery', 'supermarket', 'tesco', 'aeon', 'jaya grocer'] },
    { name: 'Entertainment', icon: '🎬', color: '#8b5cf6', keywords: ['movie', 'cinema', 'netflix', 'spotify', 'game'] },
    { name: 'Healthcare', icon: '🏥', color: '#06b6d4', keywords: ['pharmacy', 'clinic', 'hospital', 'doctor', 'medical'] },
    { name: 'Utilities', icon: '⚡', color: '#84cc16', keywords: ['electricity', 'water', 'internet', 'phone', 'utility'] },
    { name: 'Other', icon: '📦', color: '#64748b', keywords: [] }
  ];

  useEffect(() => {
    if (selectedCategory) {
      loadQuickSuggestions();
    }
  }, [selectedCategory]);

  /**
   * LOAD QUICK SUGGESTIONS
   * Load AI-powered suggestions based on selected category and past entries
   */
  const loadQuickSuggestions = async () => {
    try {
      const transactions = await DataService.getRecentTransactions();
      
      // Filter transactions by selected category
      const categoryTransactions = transactions.filter(t => 
        t.category === selectedCategory && t.type === 'expense'
      );

      // Create frequency map
      const suggestionMap: Record<string, QuickSuggestion> = {};
      
      categoryTransactions.forEach(t => {
        const key = t.description.toLowerCase();
        if (suggestionMap[key]) {
          suggestionMap[key].frequency += 1;
          // Update amount with average
          suggestionMap[key].amount = (suggestionMap[key].amount + Math.abs(t.amount)) / 2;
        } else {
          suggestionMap[key] = {
            description: t.description,
            amount: Math.abs(t.amount),
            frequency: 1
          };
        }
      });

      // Sort by frequency and take top 4
      const suggestions = Object.values(suggestionMap)
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 4);

      setQuickSuggestions(suggestions);
    } catch (error) {
      console.error('Error loading suggestions:', error);
    }
  };

  /**
   * HANDLE METHOD SELECTION
   * User chooses between manual entry or receipt scanning
   */
  const handleMethodSelect = (method: 'manual' | 'receipt') => {
    setEntryMethod(method);
    if (method === 'manual') {
      setStep('category');
    } else {
      setStep('receipt');
    }
  };

  /**
   * HANDLE RECEIPT CAMERA/GALLERY
   */
  const handleReceiptCapture = async (source: 'camera' | 'gallery') => {
    try {
      let result;
      
      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Camera permission is required to take photos.');
          return;
        }
        
        result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets[0]) {
        setReceiptImage(result.assets[0].uri);
        await processReceiptOCR(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture receipt. Please try again.');
    }
  };

  /**
   * PROCESS RECEIPT WITH OCR
   */
  const processReceiptOCR = async (imageUri: string) => {
    setIsProcessingOCR(true);
    try {
      const ocrService = new FreeOCRService();
      const extractedData = await ocrService.extractReceiptData(imageUri);
      
      // Set extracted data
      setExtractedData(extractedData);
      setDescription(extractedData.description);
      setAmount(extractedData.amount.toString());
      setSelectedCategory(extractedData.category);
      
      // Move to details step for confirmation/editing
      setStep('details');
      
      Alert.alert(
        'Receipt Processed! ✅',
        `Extracted: ${extractedData.merchant}\nAmount: RM${extractedData.amount}\nCategory: ${extractedData.category}\n\nReview and confirm the details.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('OCR Error:', error);
      Alert.alert(
        'OCR Processing Failed',
        'Could not extract data from receipt. You can enter details manually or try another image.',
        [
          { text: 'Manual Entry', onPress: () => handleMethodSelect('manual') },
          { text: 'Try Again', onPress: () => setStep('receipt') }
        ]
      );
    } finally {
      setIsProcessingOCR(false);
    }
  };

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setStep('details');
  };

  const handleQuickSuggestion = (suggestion: QuickSuggestion) => {
    setDescription(suggestion.description);
    setAmount(suggestion.amount.toFixed(2));
  };

  const handleSaveTransaction = async () => {
    if (!selectedCategory || !description.trim() || !amount.trim()) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    try {
      // In a real app, this would save to your database
      const transaction = {
        id: Date.now().toString(),
        description: description.trim(),
        amount: parseFloat(amount),
        category: selectedCategory,
        date: new Date().toISOString(),
        type: 'expense' as const
      };

      console.log('Transaction saved:', transaction);
      Alert.alert('Success', 'Transaction saved successfully!');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save transaction. Please try again.');
    }
  };

  /**
   * RENDER METHOD SELECTION STEP
   */
  const renderMethodSelection = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>How would you like to add this expense?</Text>
        <Text style={styles.stepSubtitle}>Choose your preferred method</Text>
      </View>

      <View style={styles.methodsContainer}>
        {/* Manual Entry Option */}
        <TouchableOpacity
          style={styles.methodCard}
          onPress={() => handleMethodSelect('manual')}
          activeOpacity={0.8}
        >
          <View style={[styles.methodIcon, { backgroundColor: '#3b82f6' + '20' }]}>
            <Edit3 size={32} color="#3b82f6" />
          </View>
          <Text style={styles.methodTitle}>Manual Entry</Text>
          <Text style={styles.methodDescription}>
            Choose category first, then get AI suggestions based on your past purchases
          </Text>
          <View style={styles.methodFeatures}>
            <View style={styles.featureItem}>
              <Zap size={16} color={theme.colors.success} />
              <Text style={styles.featureText}>AI-powered suggestions</Text>
            </View>
            <View style={styles.featureItem}>
              <Clock size={16} color={theme.colors.success} />
              <Text style={styles.featureText}>Quick entry from history</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Receipt Scanning Option */}
        <TouchableOpacity
          style={styles.methodCard}
          onPress={() => handleMethodSelect('receipt')}
          activeOpacity={0.8}
        >
          <View style={[styles.methodIcon, { backgroundColor: '#10b981' + '20' }]}>
            <Scan size={32} color="#10b981" />
          </View>
          <Text style={styles.methodTitle}>Scan Receipt</Text>
          <Text style={styles.methodDescription}>
            Take a photo or upload receipt image - we'll extract all details automatically
          </Text>
          <View style={styles.methodFeatures}>
            <View style={styles.featureItem}>
              <Camera size={16} color={theme.colors.success} />
              <Text style={styles.featureText}>One-tap OCR scanning</Text>
            </View>
            <View style={styles.featureItem}>
              <CheckCircle size={16} color={theme.colors.success} />
              <Text style={styles.featureText}>Auto-fill all details</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  /**
   * RENDER RECEIPT SCANNING STEP
   */
  const renderReceiptScanning = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>Scan Your Receipt</Text>
        <Text style={styles.stepSubtitle}>Take a photo or choose from gallery</Text>
      </View>

      {/* Receipt Capture Options */}
      <View style={styles.receiptOptions}>
        <TouchableOpacity
          style={styles.receiptOption}
          onPress={() => handleReceiptCapture('camera')}
          activeOpacity={0.8}
        >
          <View style={[styles.receiptOptionIcon, { backgroundColor: '#3b82f6' + '20' }]}>
            <Camera size={28} color="#3b82f6" />
          </View>
          <Text style={styles.receiptOptionTitle}>Take Photo</Text>
          <Text style={styles.receiptOptionDesc}>Use camera to scan receipt</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.receiptOption}
          onPress={() => handleReceiptCapture('gallery')}
          activeOpacity={0.8}
        >
          <View style={[styles.receiptOptionIcon, { backgroundColor: '#10b981' + '20' }]}>
            <Upload size={28} color="#10b981" />
          </View>
          <Text style={styles.receiptOptionTitle}>Choose Image</Text>
          <Text style={styles.receiptOptionDesc}>Select from gallery</Text>
        </TouchableOpacity>
      </View>

      {/* Receipt Preview */}
      {receiptImage && (
        <View style={styles.receiptPreview}>
          <Text style={styles.receiptPreviewTitle}>Receipt Image</Text>
          <Image source={{ uri: receiptImage }} style={styles.receiptImage} />
          
          {isProcessingOCR && (
            <View style={styles.processingOverlay}>
              <Text style={styles.processingText}>🤖 Processing with AI...</Text>
              <Text style={styles.processingSubtext}>Extracting receipt data</Text>
            </View>
          )}
        </View>
      )}

      {/* Tips */}
      <View style={styles.receiptTips}>
        <Text style={styles.tipsTitle}>📸 Tips for better scanning:</Text>
        <Text style={styles.tipItem}>• Ensure receipt is flat and well-lit</Text>
        <Text style={styles.tipItem}>• Capture the entire receipt</Text>
        <Text style={styles.tipItem}>• Avoid shadows and reflections</Text>
        <Text style={styles.tipItem}>• Keep text clear and readable</Text>
      </View>
    </ScrollView>
  );

  /**
   * RENDER CATEGORY SELECTION STEP
   */
  const renderCategorySelection = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>What did you spend on?</Text>
        <Text style={styles.stepSubtitle}>Choose a category to get AI-powered suggestions</Text>
      </View>

      <View style={styles.categoriesGrid}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.name}
            style={styles.categoryCard}
            onPress={() => handleCategorySelect(category.name)}
            activeOpacity={0.8}
          >
            <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
              <Text style={styles.categoryEmoji}>{category.icon}</Text>
            </View>
            <Text style={styles.categoryName}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  /**
   * RENDER DETAILS ENTRY STEP
   */
  const renderDetailsEntry = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>
          {entryMethod === 'receipt' ? 'Review & Confirm' : selectedCategory}
        </Text>
        <Text style={styles.stepSubtitle}>
          {entryMethod === 'receipt' 
            ? 'Verify the extracted information and make any needed changes'
            : 'Add details or choose from your frequent purchases'
          }
        </Text>
      </View>

      {/* Receipt Preview for OCR entries */}
      {entryMethod === 'receipt' && receiptImage && (
        <View style={styles.receiptSummary}>
          <View style={styles.receiptSummaryHeader}>
            <CheckCircle size={20} color={theme.colors.success} />
            <Text style={styles.receiptSummaryTitle}>Data Extracted Successfully</Text>
          </View>
          <Image source={{ uri: receiptImage }} style={styles.receiptThumbnail} />
          {extractedData && (
            <View style={styles.extractedInfo}>
              <Text style={styles.extractedLabel}>Merchant: {extractedData.merchant}</Text>
              <Text style={styles.extractedLabel}>Date: {extractedData.date}</Text>
            </View>
          )}
        </View>
      )}

      {/* Quick Suggestions - only for manual entry */}
      {entryMethod === 'manual' && quickSuggestions.length > 0 && (
        <View style={styles.suggestionsSection}>
          <View style={styles.sectionHeader}>
            <Zap size={20} color={theme.colors.primary} />
            <Text style={styles.sectionTitle}>AI Quick Entry</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsScroll}>
            {quickSuggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionCard}
                onPress={() => handleQuickSuggestion(suggestion)}
                activeOpacity={0.8}
              >
                <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
                <Text style={styles.suggestionAmount}>RM{suggestion.amount.toFixed(2)}</Text>
                <View style={styles.frequencyBadge}>
                  <Clock size={12} color={theme.colors.textSecondary} />
                  <Text style={styles.frequencyText}>{suggestion.frequency}x used</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Entry Form */}
      <View style={styles.manualEntry}>
        {/* Category Selection (for receipt scans) */}
        {entryMethod === 'receipt' && (
          <>
            <Text style={styles.inputLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categorySelector}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.name}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category.name && styles.categoryChipActive
                  ]}
                  onPress={() => setSelectedCategory(category.name)}
                >
                  <Text style={styles.categoryChipEmoji}>{category.icon}</Text>
                  <Text style={[
                    styles.categoryChipText,
                    selectedCategory === category.name && styles.categoryChipTextActive
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={styles.textInput}
          value={description}
          onChangeText={setDescription}
          placeholder="e.g., Starbucks Coffee"
          placeholderTextColor={theme.colors.textTertiary}
        />

        <Text style={styles.inputLabel}>Amount (RM)</Text>
        <TextInput
          style={styles.textInput}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor={theme.colors.textTertiary}
          keyboardType="decimal-pad"
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveTransaction}>
          <Text style={styles.saveButtonText}>
            {entryMethod === 'receipt' ? 'Confirm & Save' : 'Save Transaction'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  /**
   * HANDLE BACK NAVIGATION
   */
  const handleBack = () => {
    if (step === 'method') {
      router.back();
    } else if (step === 'category' || step === 'receipt') {
      setStep('method');
    } else if (step === 'details') {
      if (entryMethod === 'manual') {
        setStep('category');
      } else {
        setStep('receipt');
      }
    }
  };

  /**
   * GET HEADER TITLE
   */
  const getHeaderTitle = () => {
    switch (step) {
      case 'method':
        return 'Add Expense';
      case 'category':
        return 'Select Category';
      case 'receipt':
        return 'Scan Receipt';
      case 'details':
        return entryMethod === 'receipt' ? 'Review Details' : selectedCategory;
      default:
        return 'Add Expense';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color={theme.colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
        <TouchableOpacity 
          style={styles.receiptButton}
          onPress={() => step !== 'receipt' ? setStep('receipt') : null}
        >
          {entryMethod === 'receipt' && receiptImage ? (
            <CheckCircle size={24} color={theme.colors.success} />
          ) : (
            <Receipt size={24} color={theme.colors.primary} />
          )}
        </TouchableOpacity>
      </View>

      {/* Content */}
      {step === 'method' && renderMethodSelection()}
      {step === 'category' && renderCategorySelection()}
      {step === 'receipt' && renderReceiptScanning()}
      {step === 'details' && renderDetailsEntry()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  receiptButton: {
    padding: 8,
  },
  
  // Content
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepHeader: {
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  stepSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  
  // Categories Grid
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingBottom: 40,
  },
  categoryCard: {
    width: '47%',
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryEmoji: {
    fontSize: 28,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  
  // Suggestions Section
  suggestionsSection: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  suggestionsScroll: {
    marginBottom: 8,
  },
  suggestionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    width: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  suggestionDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 8,
    numberOfLines: 2,
  },
  suggestionAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  frequencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  frequencyText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  
  // Manual Entry
  manualEntry: {
    paddingBottom: 40,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  textInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: theme.colors.textPrimary,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  
  // Method Selection
  methodsContainer: {
    gap: 20,
    paddingBottom: 40,
  },
  methodCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  methodIcon: {
    width: 70,
    height: 70,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    alignSelf: 'center',
  },
  methodTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  methodDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  methodFeatures: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    fontWeight: '500',
  },
  
  // Receipt Scanning
  receiptOptions: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  receiptOption: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  receiptOptionIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  receiptOptionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  receiptOptionDesc: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  
  // Receipt Preview
  receiptPreview: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  receiptPreviewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  receiptImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'contain',
    backgroundColor: theme.colors.surfaceMuted,
  },
  processingOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    bottom: 50,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  processingSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  
  // Receipt Tips
  receiptTips: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  tipItem: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: 4,
  },
  
  // Receipt Summary
  receiptSummary: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  receiptSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  receiptSummaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  receiptThumbnail: {
    width: 80,
    height: 60,
    borderRadius: 8,
    resizeMode: 'cover',
    marginBottom: 12,
  },
  extractedInfo: {
    gap: 4,
  },
  extractedLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  
  // Category Selector (for receipt entries)
  categorySelector: {
    marginBottom: 20,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  categoryChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryChipEmoji: {
    fontSize: 16,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  categoryChipTextActive: {
    color: '#ffffff',
  },
});