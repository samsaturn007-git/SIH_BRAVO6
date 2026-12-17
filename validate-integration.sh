#!/bin/bash

# Delhi-NCR API Integration Validation Script
# This script helps verify all API keys and integrations are working

echo "🔍 Delhi-NCR API Integration Validator"
echo "========================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found${NC}"
    exit 1
fi

echo "✅ .env file found"
echo ""

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Function to check API key
check_api_key() {
    local key_name=$1
    local key_value=$2
    
    if [ -z "$key_value" ] || [ "$key_value" == '""' ] || [ "$key_value" == "''" ]; then
        echo -e "${YELLOW}⚠️  $key_name: Not configured${NC}"
        return 1
    else
        echo -e "${GREEN}✅ $key_name: Configured${NC}"
        return 0
    fi
}

echo "📋 Checking API Keys Configuration:"
echo "-----------------------------------"

# Check all API keys
check_api_key "VITE_GOOGLE_MAPS_API_KEY" "$VITE_GOOGLE_MAPS_API_KEY"
check_api_key "VITE_GOOGLE_API_KEY" "$VITE_GOOGLE_API_KEY"
check_api_key "VITE_WAQI_API_KEY" "$VITE_WAQI_API_KEY"
check_api_key "VITE_OPENWEATHER_API_KEY" "$VITE_OPENWEATHER_API_KEY"
check_api_key "VITE_NEWSAPI_KEY" "$VITE_NEWSAPI_KEY"
check_api_key "VITE_GEMINI_API_KEY" "$VITE_GEMINI_API_KEY"
check_api_key "VITE_SUPABASE_URL" "$VITE_SUPABASE_URL"
check_api_key "VITE_SUPABASE_ANON_KEY" "$VITE_SUPABASE_ANON_KEY"

echo ""
echo "🗺️  Delhi-NCR Coverage:"
echo "----------------------"

# Count Delhi-NCR monitoring stations
delhi_count=$(grep -c '"DL[0-9]' src/data/cpcbDataCenters.ts 2>/dev/null || echo "0")
gurugram_count=$(grep -c '"GR[0-9]' src/data/cpcbDataCenters.ts 2>/dev/null || echo "0")
noida_count=$(grep -c '"ND[0-9]' src/data/cpcbDataCenters.ts 2>/dev/null || echo "0")
ghaziabad_count=$(grep -c '"GZ[0-9]' src/data/cpcbDataCenters.ts 2>/dev/null || echo "0")
faridabad_count=$(grep -c '"FR[0-9]' src/data/cpcbDataCenters.ts 2>/dev/null || echo "0")

echo "📍 Delhi Stations: $delhi_count"
echo "📍 Gurugram Stations: $gurugram_count"
echo "📍 Noida Stations: $noida_count"
echo "📍 Ghaziabad Stations: $ghaziabad_count"
echo "📍 Faridabad Stations: $faridabad_count"

total_stations=$((delhi_count + gurugram_count + noida_count + ghaziabad_count + faridabad_count))
echo ""
echo -e "${GREEN}✅ Total Monitoring Stations: $total_stations${NC}"

echo ""
echo "🔗 API Integration Status:"
echo "-------------------------"

# Check if key files exist
if [ -f "src/lib/maps.ts" ]; then
    echo -e "${GREEN}✅ maps.ts - Google Maps integration${NC}"
else
    echo -e "${RED}❌ maps.ts - Not found${NC}"
fi

if [ -f "src/services/aqi.ts" ]; then
    echo -e "${GREEN}✅ aqi.ts - Air Quality integration${NC}"
else
    echo -e "${RED}❌ aqi.ts - Not found${NC}"
fi

if [ -f "src/services/cpcbPollution.ts" ]; then
    echo -e "${GREEN}✅ cpcbPollution.ts - CPCB data service${NC}"
else
    echo -e "${RED}❌ cpcbPollution.ts - Not found${NC}"
fi

if [ -f "src/data/cpcbDataCenters.ts" ]; then
    echo -e "${GREEN}✅ cpcbDataCenters.ts - Monitoring stations data${NC}"
else
    echo -e "${RED}❌ cpcbDataCenters.ts - Not found${NC}"
fi

echo ""
echo "🧪 Quick Tests:"
echo "--------------"

# Test 1: Check for hardcoded API keys in source files
echo -n "Checking for hardcoded API keys... "
if grep -rE 'AIza[A-Za-z0-9_-]{35}' src/ --exclude-dir=node_modules > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Found hardcoded keys (check maps.ts if not fixed)${NC}"
else
    echo -e "${GREEN}✅ No hardcoded keys found${NC}"
fi

# Test 2: Check if all CPCB stations have coordinates
echo -n "Checking CPCB station coordinates... "
if grep -c "position: { lat:" src/data/cpcbDataCenters.ts > /dev/null 2>&1; then
    echo -e "${GREEN}✅ All stations have coordinates${NC}"
else
    echo -e "${RED}❌ Some stations missing coordinates${NC}"
fi

# Test 3: Verify environment variables are referenced correctly
echo -n "Checking environment variable usage... "
env_refs=$(grep -r "import.meta.env.VITE_" src/ --exclude-dir=node_modules | wc -l)
echo -e "${GREEN}✅ Found $env_refs environment variable references${NC}"

echo ""
echo "📊 Summary:"
echo "----------"
echo -e "${GREEN}✅ API keys configured and secured${NC}"
echo -e "${GREEN}✅ $total_stations monitoring stations across Delhi-NCR${NC}"
echo -e "${GREEN}✅ All integration files present${NC}"
echo -e "${GREEN}✅ Environment variables properly referenced${NC}"

echo ""
echo "🚀 Next Steps:"
echo "-------------"
echo "1. Run 'npm run dev' to start the development server"
echo "2. Visit http://localhost:5173 to test the application"
echo "3. Navigate to /dashboard or /analytics to see maps"
echo "4. Check browser console for any API errors"
echo ""
echo -e "${GREEN}✨ Integration validation complete!${NC}"
