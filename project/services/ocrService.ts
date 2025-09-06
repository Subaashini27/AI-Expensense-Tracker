import * as FileSystem from 'expo-file-system';

interface OCRResult {
  description: string;
  amount: number;
  category: string;
  date: string;
  merchant: string;
  items?: Array<{ name: string; price: number }>;
}

interface GoogleVisionResponse {
  responses: Array<{
    textAnnotations: Array<{
      description: string;
      boundingPoly: {
        vertices: Array<{ x: number; y: number }>;
      };
    }>;
  }>;
}

export class OCRService {
  private apiKey: string;
  private visionApiUrl = 'https://vision.googleapis.com/v1/images:annotate';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async extractReceiptData(imageUri: string): Promise<OCRResult> {
    try {
      // Convert image to base64
      const base64Image = await this.imageToBase64(imageUri);
      
      // Call Google Vision API
      const response = await fetch(`${this.visionApiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Image,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                  maxResults: 1,
                },
              ],
            },
          ],
        }),
      });

      const data: GoogleVisionResponse = await response.json();
      
      if (!data.responses || !data.responses[0]?.textAnnotations) {
        throw new Error('No text detected in image');
      }

      const extractedText = data.responses[0].textAnnotations[0].description;
      
      // Parse the extracted text
      return this.parseReceiptText(extractedText);
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Failed to process receipt image');
    }
  }

  private async imageToBase64(imageUri: string): Promise<string> {
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64;
  }

  private parseReceiptText(text: string): OCRResult {
    const lines = text.split('\n').filter(line => line.trim());
    
    // Extract merchant name (usually first few lines)
    const merchant = this.extractMerchant(lines);
    
    // Extract total amount (look for patterns like "TOTAL: $XX.XX")
    const amount = this.extractAmount(lines);
    
    // Extract date
    const date = this.extractDate(lines);
    
    // Determine category based on merchant and items
    const category = this.determineCategory(merchant, lines);
    
    // Extract items (optional)
    const items = this.extractItems(lines);

    return {
      description: `${merchant} - Receipt`,
      amount,
      category,
      date,
      merchant,
      items,
    };
  }

  private extractMerchant(lines: string[]): string {
    // Look for merchant name in first few lines
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      const line = lines[i].toUpperCase();
      if (line.includes('STARBUCKS')) return 'Starbucks Coffee';
      if (line.includes('MCDONALD')) return 'McDonald\'s';
      if (line.includes('KFC')) return 'KFC';
      if (line.includes('PIZZA HUT')) return 'Pizza Hut';
      if (line.includes('DOMINO')) return 'Domino\'s Pizza';
      if (line.includes('AEON')) return 'AEON';
      if (line.includes('TESCO')) return 'Tesco';
      if (line.includes('GIANT')) return 'Giant';
      if (line.includes('PETRONAS')) return 'Petronas';
      if (line.includes('SHELL')) return 'Shell';
    }
    
    // Fallback: use first line as merchant
    return lines[0] || 'Unknown Merchant';
  }

  private extractAmount(lines: string[]): number {
    // Look for total amount patterns
    const totalPatterns = [
      /TOTAL[:\s]*RM?\s*(\d+\.?\d*)/i,
      /TOTAL[:\s]*\$?\s*(\d+\.?\d*)/i,
      /GRAND TOTAL[:\s]*RM?\s*(\d+\.?\d*)/i,
      /AMOUNT[:\s]*RM?\s*(\d+\.?\d*)/i,
      /RM?\s*(\d+\.?\d*)/i,
    ];

    for (const line of lines) {
      for (const pattern of totalPatterns) {
        const match = line.match(pattern);
        if (match) {
          return parseFloat(match[1]);
        }
      }
    }

    // Look for the highest number in the receipt
    let highestAmount = 0;
    for (const line of lines) {
      const numbers = line.match(/\d+\.?\d*/g);
      if (numbers) {
        for (const num of numbers) {
          const amount = parseFloat(num);
          if (amount > highestAmount && amount < 10000) { // Reasonable range
            highestAmount = amount;
          }
        }
      }
    }

    return highestAmount;
  }

  private extractDate(lines: string[]): string {
    // Look for date patterns
    const datePatterns = [
      /\d{1,2}\/\d{1,2}\/\d{2,4}/,
      /\d{1,2}-\d{1,2}-\d{2,4}/,
      /\d{1,2}\.\d{1,2}\.\d{2,4}/,
    ];

    for (const line of lines) {
      for (const pattern of datePatterns) {
        const match = line.match(pattern);
        if (match) {
          return match[0];
        }
      }
    }

    // Return current date if no date found
    return new Date().toLocaleDateString();
  }

  private determineCategory(merchant: string, lines: string[]): string {
    const merchantLower = merchant.toLowerCase();
    const text = lines.join(' ').toLowerCase();

    // Food & Dining
    if (merchantLower.includes('starbucks') || 
        merchantLower.includes('mcdonald') || 
        merchantLower.includes('kfc') ||
        merchantLower.includes('pizza') ||
        text.includes('restaurant') ||
        text.includes('cafe')) {
      return 'Food & Dining';
    }

    // Groceries
    if (merchantLower.includes('aeon') || 
        merchantLower.includes('tesco') || 
        merchantLower.includes('giant') ||
        text.includes('grocery') ||
        text.includes('supermarket')) {
      return 'Groceries';
    }

    // Transportation
    if (merchantLower.includes('petronas') || 
        merchantLower.includes('shell') ||
        text.includes('fuel') ||
        text.includes('gas')) {
      return 'Transportation';
    }

    // Shopping
    if (text.includes('clothing') || 
        text.includes('shoes') ||
        text.includes('electronics')) {
      return 'Shopping';
    }

    // Default
    return 'Other';
  }

  private extractItems(lines: string[]): Array<{ name: string; price: number }> {
    const items: Array<{ name: string; price: number }> = [];
    
    for (const line of lines) {
      // Look for item patterns (item name followed by price)
      const itemMatch = line.match(/^(.+?)\s+RM?\s*(\d+\.?\d*)$/i);
      if (itemMatch) {
        items.push({
          name: itemMatch[1].trim(),
          price: parseFloat(itemMatch[2]),
        });
      }
    }

    return items;
  }
}

// Usage example:
// const ocrService = new OCRService('YOUR_GOOGLE_CLOUD_API_KEY');
// const result = await ocrService.extractReceiptData(imageUri);


