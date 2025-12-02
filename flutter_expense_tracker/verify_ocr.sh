#!/bin/bash

# OCR Function Verification Script
# This script checks if all OCR components are properly configured

echo "🔍 AI Expense Tracker - OCR Verification Script"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "pubspec.yaml" ]; then
    echo -e "${RED}❌ Error: pubspec.yaml not found${NC}"
    echo "Please run this script from the flutter_expense_tracker directory"
    exit 1
fi

echo "✅ Directory check passed"
echo ""

# 1. Check Dependencies
echo "📦 Checking Dependencies..."
echo "----------------------------"

dependencies=(
    "google_mlkit_text_recognition"
    "image_picker"
    "http"
    "camera"
    "permission_handler"
)

for dep in "${dependencies[@]}"; do
    if grep -q "$dep" pubspec.yaml; then
        echo -e "${GREEN}✅ $dep${NC}"
    else
        echo -e "${RED}❌ $dep - NOT FOUND${NC}"
    fi
done
echo ""

# 2. Check if OCR Service file exists
echo "📄 Checking OCR Service Files..."
echo "---------------------------------"

files=(
    "lib/services/ocr_service.dart"
    "lib/models/ocr_result.dart"
    "lib/screens/add_expense_screen.dart"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ $file${NC}"
    else
        echo -e "${RED}❌ $file - NOT FOUND${NC}"
    fi
done
echo ""

# 3. Check OCR Service Implementation
echo "🔧 Checking OCR Service Implementation..."
echo "------------------------------------------"

if [ -f "lib/services/ocr_service.dart" ]; then
    # Check for key methods
    methods=(
        "extractReceiptData"
        "_extractWithMLKit"
        "_extractWithOCRSpace"
        "_parseReceiptText"
        "_extractAmount"
        "_extractDate"
        "_extractMerchant"
        "_determineCategory"
    )
    
    for method in "${methods[@]}"; do
        if grep -q "$method" lib/services/ocr_service.dart; then
            echo -e "${GREEN}✅ Method: $method${NC}"
        else
            echo -e "${RED}❌ Method: $method - NOT FOUND${NC}"
        fi
    done
else
    echo -e "${RED}❌ OCR Service file not found${NC}"
fi
echo ""

# 4. Check API Key Configuration
echo "🔑 Checking API Configuration..."
echo "---------------------------------"

if grep -q "K81724188988957" lib/services/ocr_service.dart; then
    echo -e "${GREEN}✅ OCR.space API key configured${NC}"
else
    echo -e "${YELLOW}⚠️  OCR.space API key not found or different${NC}"
fi
echo ""

# 5. Check Android Permissions
echo "📱 Checking Android Permissions..."
echo "-----------------------------------"

if [ -f "android/app/src/main/AndroidManifest.xml" ]; then
    permissions=(
        "CAMERA"
        "READ_EXTERNAL_STORAGE"
        "WRITE_EXTERNAL_STORAGE"
        "INTERNET"
    )
    
    for perm in "${permissions[@]}"; do
        if grep -q "$perm" android/app/src/main/AndroidManifest.xml; then
            echo -e "${GREEN}✅ Permission: $perm${NC}"
        else
            echo -e "${YELLOW}⚠️  Permission: $perm - NOT FOUND${NC}"
        fi
    done
else
    echo -e "${RED}❌ AndroidManifest.xml not found${NC}"
fi
echo ""

# 6. Check Integration in Add Expense Screen
echo "🔗 Checking OCR Integration..."
echo "-------------------------------"

if [ -f "lib/screens/add_expense_screen.dart" ]; then
    integrations=(
        "OCRService"
        "ImagePicker"
        "_scanReceipt"
        "extractReceiptData"
    )
    
    for integration in "${integrations[@]}"; do
        if grep -q "$integration" lib/screens/add_expense_screen.dart; then
            echo -e "${GREEN}✅ $integration integrated${NC}"
        else
            echo -e "${RED}❌ $integration - NOT INTEGRATED${NC}"
        fi
    done
else
    echo -e "${RED}❌ Add Expense Screen not found${NC}"
fi
echo ""

# 7. Run Flutter Doctor
echo "🩺 Running Flutter Doctor..."
echo "-----------------------------"
flutter doctor --version
echo ""

# 8. Check for compilation errors
echo "🔨 Checking for Compilation Errors..."
echo "--------------------------------------"
flutter analyze lib/services/ocr_service.dart 2>&1 | grep -E "error|warning" || echo -e "${GREEN}✅ No compilation errors in OCR service${NC}"
echo ""

# Summary
echo ""
echo "📊 VERIFICATION SUMMARY"
echo "======================="
echo ""
echo "To test OCR functionality manually:"
echo "1. Run: flutter run"
echo "2. Navigate to 'Add Expense' screen"
echo "3. Tap the camera icon"
echo "4. Select 'Take Photo' or 'Choose from Gallery'"
echo "5. Scan a receipt"
echo "6. Verify extracted data appears in the form"
echo ""
echo "Expected behavior:"
echo "✅ Camera/Gallery opens"
echo "✅ Image is captured/selected"
echo "✅ Loading indicator appears"
echo "✅ Amount is extracted and filled"
echo "✅ Merchant name appears in description"
echo "✅ Category is auto-suggested"
echo "✅ Date is extracted or defaults to today"
echo ""
echo "Common issues and fixes:"
echo "- Camera not opening: Check camera permissions in AndroidManifest.xml"
echo "- No text detected: Ensure image is clear and receipt is well-lit"
echo "- Wrong amount: Check if receipt has clear 'TOTAL' label"
echo "- API timeout: Check internet connection for OCR.space fallback"
echo ""
echo "For detailed logs, run: flutter run --verbose"
echo ""
