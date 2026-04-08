#!/bin/bash

# ============================================
# SECURITY IMPLEMENTATION VERIFICATION SCRIPT
# ============================================
# Run this script to verify all security components are properly installed

echo "🔒 Web Server Management App - Security Verification"
echo "======================================================"

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PASSED=0
FAILED=0

# Function to check file existence
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $1"
        ((FAILED++))
    fi
}

# Function to check directory existence
check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $1"
        ((FAILED++))
    fi
}

echo ""
echo "1. Backend Security Files"
echo "-------------------------"
check_file "backend/src/middleware/authMiddleware.js"
check_file "backend/src/middleware/csrfMiddleware.js"
check_file "backend/src/utils/securityValidation.js"
check_file "backend/src/config/security.js"
check_file "backend/src/routes/auth.js"
check_file "backend/src/server.js"

echo ""
echo "2. Frontend Security Files"
echo "--------------------------"
check_file "frontend/src/services/securityService.js"
check_dir "frontend/src"

echo ""
echo "3. Configuration & Environment"
echo "-------------------------------"
check_file ".env.security"

echo ""
echo "4. Documentation"
echo "----------------"
check_file "backend/SECURITY.md"
check_file "SECURITY_CHANGELOG.md"

echo ""
echo "5. Project Files"
echo "----------------"
check_file "backend/package.json"
check_file "frontend/package.json"

echo ""
echo "6. Key Security Libraries (check backend/package.json)"
echo "------------------------------------------------------"
if grep -q '"helmet"' backend/package.json; then
    echo -e "${GREEN}✓${NC} helmet.js (Security Headers)"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} helmet.js (Security Headers)"
    ((FAILED++))
fi

if grep -q '"bcryptjs"' backend/package.json; then
    echo -e "${GREEN}✓${NC} bcryptjs (Password Hashing)"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} bcryptjs (Password Hashing)"
    ((FAILED++))
fi

if grep -q '"express-rate-limit"' backend/package.json; then
    echo -e "${GREEN}✓${NC} express-rate-limit (Rate Limiting)"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} express-rate-limit (Rate Limiting)"
    ((FAILED++))
fi

if grep -q '"jsonwebtoken"' backend/package.json; then
    echo -e "${GREEN}✓${NC} jsonwebtoken (JWT)"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} jsonwebtoken (JWT)"
    ((FAILED++))
fi

if grep -q '"cors"' backend/package.json; then
    echo -e "${GREEN}✓${NC} cors (CORS Protection)"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} cors (CORS Protection)"
    ((FAILED++))
fi

echo ""
echo "======================================================"
echo -e "Results: ${GREEN}$PASSED Passed${NC} | ${RED}$FAILED Failed${NC}"
echo "======================================================"

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All security components are properly installed!${NC}"
    echo ""
    echo "Next Steps:"
    echo "1. Install dependencies: npm install"
    echo "2. Configure .env file - copy from .env.security"
    echo "3. Review backend/SECURITY.md for detailed information"
    echo "4. Review frontend/src/services/securityService.js for client-side implementation"
    echo "5. Test security features (see SECURITY.md for testing guide)"
    exit 0
else
    echo -e "${RED}✗ Some security components are missing!${NC}"
    echo ""
    echo "Failed Items:"
    echo "- Check the output above for missing files"
    echo "- Ensure all files were created during setup"
    echo "- Re-run setup script if needed"
    exit 1
fi
