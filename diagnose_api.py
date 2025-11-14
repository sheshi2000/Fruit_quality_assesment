import requests
import json

API_BASE = "https://fruit-production-0a73.up.railway.app"

def diagnose_issues():
    print("🔍 DIAGNOSING API ISSUES")
    print("=" * 50)
    
    # Test health endpoint
    print("1. Testing health endpoint...")
    try:
        health_response = requests.get(f"{API_BASE}/health", timeout=10)
        print(f"   ✅ Health endpoint accessible")
        print(f"   📊 Response: {health_response.json()}")
    except Exception as e:
        print(f"   ❌ Health endpoint failed: {e}")
        return
    
    # Check if model is loaded
    health_data = health_response.json()
    if not health_data.get('model_loaded'):
        print("\n❌ MODEL NOT LOADED - Possible issues:")
        print("   • Model file not downloaded from Google Drive")
        print("   • Incorrect Google Drive file ID")
        print("   • Model file corrupted")
        print("   • TensorFlow/Keras version mismatch")
    
    # Test root endpoint
    print("\n2. Testing root endpoint...")
    try:
        root_response = requests.get(API_BASE, timeout=10)
        print(f"   ✅ Root endpoint accessible")
        print(f"   📊 Response: {root_response.json()}")
    except Exception as e:
        print(f"   ❌ Root endpoint failed: {e}")
    
    # Test prediction with detailed error
    print("\n3. Testing prediction with detailed error...")
    try:
        # Try with a small test image first
        files = {'image': ('test.jpg', b'fake image data', 'image/jpeg')}
        prediction_response = requests.post(f"{API_BASE}/predict", files=files, timeout=30)
        
        print(f"   📊 Status Code: {prediction_response.status_code}")
        
        if prediction_response.status_code == 500:
            print("   ❌ Server Error 500 - Internal server error")
            try:
                error_data = prediction_response.json()
                print(f"   🔍 Error details: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   🔍 Raw error: {prediction_response.text}")
        else:
            print(f"   📝 Response: {prediction_response.text}")
            
    except Exception as e:
        print(f"   ❌ Prediction test failed: {e}")
    
    print("\n" + "=" * 50)
    print("🔧 SOLUTIONS TO TRY:")
    print("1. Check Railway deployment logs for model download errors")
    print("2. Verify Google Drive file ID in your app.py")
    print("3. Check if model file exists in Railway environment")
    print("4. Test with a valid image file")
    print("5. Check TensorFlow compatibility")

if __name__ == "__main__":
    diagnose_issues()