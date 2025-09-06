import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal } from 'react-native';
import { FileText, Download, Mail, X, Calendar } from 'lucide-react-native';
import { PDFService } from '@/services/pdfService';

interface PDFReportGeneratorProps {
  transactions: Array<{
    id: string;
    description: string;
    amount: number;
    category: string;
    date: string;
    type: 'manual' | 'receipt';
    receiptImage?: string;
  }>;
  categoryBreakdown: Array<{
    name: string;
    amount: number;
    percentage: number;
    color: string;
  }>;
  monthlyTrend: Array<{
    month: string;
    amount: number;
  }>;
}

export default function PDFReportGenerator({ 
  transactions, 
  categoryBreakdown, 
  monthlyTrend 
}: PDFReportGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  const periods = [
    { id: 'week', label: 'This Week', days: 7 },
    { id: 'month', label: 'This Month', days: 30 },
    { id: 'quarter', label: 'This Quarter', days: 90 },
    { id: 'year', label: 'This Year', days: 365 },
  ];

  const calculateSummary = (periodDays: number) => {
    const now = new Date();
    const startDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);
    
    const filteredTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate >= startDate && transactionDate <= now;
    });

    const totalSpent = filteredTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalIncome = 0; // Mock income - you can add income tracking later
    const netAmount = totalIncome - totalSpent;

    return {
      totalSpent,
      totalIncome,
      netAmount,
      transactions: filteredTransactions,
    };
  };

  const generateReport = async (period: string) => {
    setIsGenerating(true);
    try {
      const periodData = periods.find(p => p.id === period);
      if (!periodData) throw new Error('Invalid period');

      const summary = calculateSummary(periodData.days);
      
      const expenseSummary = {
        ...summary,
        period: periodData.label,
        categoryBreakdown: categoryBreakdown.map(cat => ({
          category: cat.name,
          amount: cat.amount,
          percentage: cat.percentage,
          color: cat.color,
        })),
        monthlyTrend,
      };

      const pdfService = new PDFService();
      const pdfUri = await pdfService.generateExpenseReport(expenseSummary);
      
      Alert.alert(
        'Report Generated!',
        'Your expense report has been created. Would you like to share it?',
        [
          {
            text: 'Share',
            onPress: () => shareReport(pdfUri),
          },
          {
            text: 'Download',
            onPress: () => downloadReport(pdfUri),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      console.error('Report Generation Error:', error);
      Alert.alert('Error', 'Failed to generate report. Please try again.');
    } finally {
      setIsGenerating(false);
      setShowPeriodModal(false);
    }
  };

  const shareReport = async (pdfUri: string) => {
    try {
      const pdfService = new PDFService();
      await pdfService.sharePDF(pdfUri, 'expense-report.pdf');
    } catch (error) {
      console.error('Sharing Error:', error);
      Alert.alert('Error', 'Failed to share report.');
    }
  };

  const downloadReport = async (pdfUri: string) => {
    try {
      const pdfService = new PDFService();
      await pdfService.sharePDF(pdfUri, 'expense-report.pdf');
    } catch (error) {
      console.error('Download Error:', error);
      Alert.alert('Error', 'Failed to download report.');
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>📄 Generate Report</Text>
          <FileText size={20} color="#64748b" />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.generateButton}
            onPress={() => setShowPeriodModal(true)}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <Text style={styles.buttonText}>Generating...</Text>
            ) : (
              <>
                <FileText size={20} color="#ffffff" />
                <Text style={styles.buttonText}>Generate PDF Report</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.featuresList}>
          <Text style={styles.featuresTitle}>Report includes:</Text>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>📊 Category breakdown with percentages</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>📈 Monthly spending trends</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>📝 Recent transactions list</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>💰 Total spent, income & net amount</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureText}>📧 Email or download options</Text>
          </View>
        </View>
      </View>

      <Modal
        visible={showPeriodModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPeriodModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Report Period</Text>
              <TouchableOpacity onPress={() => setShowPeriodModal(false)}>
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.periodOptions}>
              {periods.map((period) => (
                <TouchableOpacity
                  key={period.id}
                  style={[
                    styles.periodOption,
                    selectedPeriod === period.id && styles.periodOptionActive,
                  ]}
                  onPress={() => setSelectedPeriod(period.id)}
                >
                  <Calendar size={20} color={selectedPeriod === period.id ? '#ffffff' : '#64748b'} />
                  <Text style={[
                    styles.periodOptionText,
                    selectedPeriod === period.id && styles.periodOptionTextActive,
                  ]}>
                    {period.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.generateModalButton}
              onPress={() => generateReport(selectedPeriod)}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <Text style={styles.generateModalButtonText}>Generating...</Text>
              ) : (
                <>
                  <FileText size={20} color="#ffffff" />
                  <Text style={styles.generateModalButtonText}>Generate Report</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  generateButton: {
    backgroundColor: '#14B8A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  featuresList: {
    gap: 8,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: '#64748b',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  periodOptions: {
    gap: 12,
    marginBottom: 20,
  },
  periodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    gap: 12,
  },
  periodOptionActive: {
    backgroundColor: '#14B8A6',
  },
  periodOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  periodOptionTextActive: {
    color: '#ffffff',
  },
  generateModalButton: {
    backgroundColor: '#14B8A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  generateModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});















