import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, Upload, Plus, X, Receipt, Brain, Zap } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { FreeOCRService } from '@/services/freeOCRService';
import AIService from '@/services/aiService';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  type: 'manual' | 'receipt';
  receiptImage?: string;
}

interface TransactionEntryProps {
  onSave: (transaction: Transaction) => void;
  onClose: () => void;
}

export default function TransactionEntry({ onSave, onClose }: TransactionEntryProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Dining');
  const [entryType, setEntryType] = useState<'manual' | 'receipt'>('manual');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);

  const categories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Groceries',
    'Utilities',
    'Healthcare',
    'Education',
    'Other'
  ];

  /**
   * AI SMART CATEGORIZATION
   * Automatically suggests category based on description
   */
  useEffect(() => {
    if (description.trim().length > 3) {
      const suggestedCategory = AIService.smartCategorizeExpense(description, parseFloat(amount) || 0);
      if (suggestedCategory !== category) {
        setAiSuggestion(suggestedCategory);
        setShowAiSuggestion(true);
      } else {
        setShowAiSuggestion(false);
      }
    } else {
      setShowAiSuggestion(false);
    }
  }, [description, amount]);

  /**
   * ACCEPT AI SUGGESTION
   * Applies the AI-suggested category
   */
  const acceptAiSuggestion = () => {
    setCategory(aiSuggestion);
    setShowAiSuggestion(false);
  };

  const processReceiptOCR = async (imageUri: string) => {
    setIsProcessing(true);
    try {
      // Initialize free OCR service
      const ocrService = new FreeOCRService();
      
      // Extract data from receipt
      const ocrResults = await ocrService.extractReceiptData(imageUri);
      
      setDescription(ocrResults.description);
      setAmount(ocrResults.amount.toString());
      setCategory(ocrResults.category);
      setReceiptImage(imageUri);
      
      Alert.alert(
        'Receipt Processed', 
        `Extracted: ${ocrResults.merchant}\nAmount: RM${ocrResults.amount}\nCategory: ${ocrResults.category}`
      );
    } catch (error) {
      console.error('OCR Error:', error);
      Alert.alert('Error', 'Failed to process receipt. Please try manual entry.');
    } finally {
      setIsProcessing(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await processReceiptOCR(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      await processReceiptOCR(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!description.trim() || !amount.trim()) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    const transaction: Transaction = {
      id: Date.now().toString(),
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date: new Date().toLocaleDateString(),
      type: entryType,
      receiptImage: receiptImage || undefined,
    };

    onSave(transaction);
    onClose();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Add Transaction</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color="#64748b" />
        </TouchableOpacity>
      </View>

      <View style={styles.entryTypeContainer}>
        <TouchableOpacity
          style={[styles.typeButton, entryType === 'manual' && styles.typeButtonActive]}
          onPress={() => setEntryType('manual')}
        >
          <Plus size={20} color={entryType === 'manual' ? '#ffffff' : '#64748b'} />
          <Text style={[styles.typeButtonText, entryType === 'manual' && styles.typeButtonTextActive]}>
            Manual Entry
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.typeButton, entryType === 'receipt' && styles.typeButtonActive]}
          onPress={() => setEntryType('receipt')}
        >
          <Receipt size={20} color={entryType === 'receipt' ? '#ffffff' : '#64748b'} />
          <Text style={[styles.typeButtonText, entryType === 'receipt' && styles.typeButtonTextActive]}>
            Receipt Upload
          </Text>
        </TouchableOpacity>
      </View>

      {entryType === 'receipt' && (
        <View style={styles.receiptSection}>
          <Text style={styles.sectionTitle}>Upload Receipt</Text>
          <View style={styles.receiptButtons}>
            <TouchableOpacity style={styles.receiptButton} onPress={takePhoto}>
              <Camera size={24} color="#14B8A6" />
              <Text style={styles.receiptButtonText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.receiptButton} onPress={pickImage}>
              <Upload size={24} color="#14B8A6" />
              <Text style={styles.receiptButtonText}>Choose Photo</Text>
            </TouchableOpacity>
          </View>
          
          {isProcessing && (
            <View style={styles.processingContainer}>
              <Text style={styles.processingText}>Processing receipt...</Text>
            </View>
          )}
          
          {receiptImage && (
            <View style={styles.receiptPreview}>
              <Image source={{ uri: receiptImage }} style={styles.receiptImage} />
              <Text style={styles.receiptLabel}>Receipt uploaded ✓</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="e.g., Starbucks Coffee"
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount (RM)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor="#9ca3af"
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          
          {/* AI Suggestion Banner */}
          {showAiSuggestion && (
            <View style={styles.aiSuggestionBanner}>
              <View style={styles.aiSuggestionContent}>
                <View style={styles.aiSuggestionIcon}>
                  <Brain size={16} color="#6366F1" />
                </View>
                <View style={styles.aiSuggestionText}>
                  <Text style={styles.aiSuggestionTitle}>AI suggests: {aiSuggestion}</Text>
                  <Text style={styles.aiSuggestionSubtitle}>Based on your description</Text>
                </View>
                <TouchableOpacity style={styles.acceptButton} onPress={acceptAiSuggestion}>
                  <Zap size={14} color="#fff" />
                  <Text style={styles.acceptButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          
          <View style={styles.categoryContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.categoryChipText, category === cat && styles.categoryChipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Save Transaction</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
  },
  closeButton: {
    padding: 8,
  },
  entryTypeContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  typeButtonActive: {
    backgroundColor: '#14B8A6',
    borderColor: '#14B8A6',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  typeButtonTextActive: {
    color: '#ffffff',
  },
  receiptSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  receiptButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  receiptButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  receiptButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#14B8A6',
  },
  processingContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    alignItems: 'center',
  },
  processingText: {
    fontSize: 14,
    color: '#92400e',
  },
  receiptPreview: {
    marginTop: 12,
    alignItems: 'center',
  },
  receiptImage: {
    width: 100,
    height: 60,
    borderRadius: 8,
    marginBottom: 8,
  },
  receiptLabel: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '500',
  },
  form: {
    paddingHorizontal: 20,
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  categoryChipActive: {
    backgroundColor: '#14B8A6',
    borderColor: '#14B8A6',
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748b',
  },
  categoryChipTextActive: {
    color: '#ffffff',
  },
  
  // AI Suggestion Styles
  aiSuggestionBanner: {
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    marginBottom: 12,
    overflow: 'hidden',
  },
  aiSuggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  aiSuggestionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  aiSuggestionText: {
    flex: 1,
  },
  aiSuggestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4338CA',
    marginBottom: 2,
  },
  aiSuggestionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  acceptButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  
  saveButton: {
    backgroundColor: '#14B8A6',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
