class OCRResult {
  final String description;
  final double amount;
  final String category;
  final DateTime date;
  final String merchant;
  final List<ReceiptItem>? items;

  OCRResult({
    required this.description,
    required this.amount,
    required this.category,
    required this.date,
    required this.merchant,
    this.items,
  });

  factory OCRResult.fromMap(Map<String, dynamic> map) {
    return OCRResult(
      description: map['description'] ?? '',
      amount: (map['amount'] as num).toDouble(),
      category: map['category'] ?? '',
      date: DateTime.parse(map['date']),
      merchant: map['merchant'] ?? '',
      items: map['items']?.map<ReceiptItem>((item) => ReceiptItem.fromMap(item)).toList(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'description': description,
      'amount': amount,
      'category': category,
      'date': date.toIso8601String(),
      'merchant': merchant,
      'items': items?.map((item) => item.toMap()).toList(),
    };
  }
}

class ReceiptItem {
  final String name;
  final double price;
  final int? quantity;

  ReceiptItem({
    required this.name,
    required this.price,
    this.quantity,
  });

  factory ReceiptItem.fromMap(Map<String, dynamic> map) {
    return ReceiptItem(
      name: map['name'] ?? '',
      price: (map['price'] as num).toDouble(),
      quantity: map['quantity']?.toInt(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'price': price,
      'quantity': quantity,
    };
  }
}
