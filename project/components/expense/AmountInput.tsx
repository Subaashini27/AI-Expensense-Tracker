import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { Banknote } from 'lucide-react-native';

interface AmountInputProps {
  value: string;
  onChangeText: (text: string) => void;
}

export default function AmountInput({ value, onChangeText }: AmountInputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Amount</Text>
      <View style={styles.inputContainer}>
        <View style={styles.currencyIcon}>
          <Banknote size={24} color="#14B8A6" />
        </View>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          value={value}
          onChangeText={onChangeText}
          keyboardType="numeric"
          placeholderTextColor="#94a3b8"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  currencyIcon: {
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#1e293b',
    padding: 16,
  },
});