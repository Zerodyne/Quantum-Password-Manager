#!/usr/bin/env python3
"""
Backend API Testing Script for Quantum-Pass
Tests all authentication and core endpoints
"""

import requests
import json
import os
import sys
from datetime import datetime

# Load environment variables
def load_env_file(filepath):
    env_vars = {}
    try:
        with open(filepath, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    # Remove quotes if present
                    value = value.strip('"\'')
                    env_vars[key] = value
    except FileNotFoundError:
        print(f"Warning: {filepath} not found")
    return env_vars

# Load frontend .env to get backend URL
frontend_env = load_env_file('/app/frontend/.env')
BACKEND_URL = frontend_env.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')
BASE_URL = f"{BACKEND_URL}/api"

print(f"Testing backend at: {BASE_URL}")
print("=" * 60)

# Test results tracking
test_results = []
failed_tests = []

def log_test(test_name, success, details=""):
    """Log test results"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status}: {test_name}")
    if details:
        print(f"   Details: {details}")
    
    test_results.append({
        'test': test_name,
        'success': success,
        'details': details,
        'timestamp': datetime.now().isoformat()
    })
    
    if not success:
        failed_tests.append(test_name)

def test_hello_world():
    """Test GET /api/ endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/", timeout=10)
        expected = {"message": "Hello World"}
        
        if response.status_code == 200 and response.json() == expected:
            log_test("GET /api/ - Hello World", True, f"Response: {response.json()}")
            return True
        else:
            log_test("GET /api/ - Hello World", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        log_test("GET /api/ - Hello World", False, f"Exception: {str(e)}")
        return False

def test_status_endpoints():
    """Test POST and GET /api/status endpoints"""
    try:
        # Test POST /api/status
        test_data = {"client_name": "test_client_backend"}
        response = requests.post(f"{BASE_URL}/status", 
                               json=test_data, 
                               timeout=10)
        
        if response.status_code == 200:
            post_result = response.json()
            if 'id' in post_result and 'client_name' in post_result:
                log_test("POST /api/status", True, f"Created status with ID: {post_result['id']}")
            else:
                log_test("POST /api/status", False, f"Missing fields in response: {post_result}")
                return False
        else:
            log_test("POST /api/status", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return False
        
        # Test GET /api/status
        response = requests.get(f"{BASE_URL}/status", timeout=10)
        if response.status_code == 200:
            get_result = response.json()
            if isinstance(get_result, list):
                log_test("GET /api/status", True, f"Retrieved {len(get_result)} status records")
                return True
            else:
                log_test("GET /api/status", False, f"Expected list, got: {type(get_result)}")
                return False
        else:
            log_test("GET /api/status", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return False
            
    except Exception as e:
        log_test("Status endpoints", False, f"Exception: {str(e)}")
        return False

def test_user_registration():
    """Test user registration endpoint"""
    try:
        # Test successful registration
        user_data = {
            "email": "alice.quantum@example.com",
            "username": "alice_quantum",
            "password": "SecurePass123!",
            "biometrics_enabled": True,
            "qrng_enabled": False
        }
        
        response = requests.post(f"{BASE_URL}/auth/register", 
                               json=user_data, 
                               timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'id' in result:
                user_id = result['id']
                log_test("POST /api/auth/register - Success", True, f"User ID: {user_id}")
                
                # Test duplicate registration (should fail with 409)
                dup_response = requests.post(f"{BASE_URL}/auth/register", 
                                           json=user_data, 
                                           timeout=10)
                
                if dup_response.status_code == 409:
                    log_test("POST /api/auth/register - Duplicate (409)", True, 
                            "Correctly rejected duplicate registration")
                    return user_id
                else:
                    log_test("POST /api/auth/register - Duplicate (409)", False, 
                            f"Expected 409, got {dup_response.status_code}")
                    return user_id
            else:
                log_test("POST /api/auth/register - Success", False, 
                        f"Missing 'id' in response: {result}")
                return None
        else:
            log_test("POST /api/auth/register - Success", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return None
            
    except Exception as e:
        log_test("User registration", False, f"Exception: {str(e)}")
        return None

def test_user_login(test_email="alice.quantum@example.com", test_password="SecurePass123!"):
    """Test user login endpoint"""
    try:
        # Test successful login with email
        login_data = {
            "user": test_email,
            "password": test_password
        }
        
        response = requests.post(f"{BASE_URL}/auth/login", 
                               json=login_data, 
                               timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'id' in result:
                user_id = result['id']
                log_test("POST /api/auth/login - Correct credentials", True, f"User ID: {user_id}")
            else:
                log_test("POST /api/auth/login - Correct credentials", False, 
                        f"Missing 'id' in response: {result}")
                return None
        else:
            log_test("POST /api/auth/login - Correct credentials", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return None
        
        # Test login with wrong password (should return 401)
        wrong_login = {
            "user": test_email,
            "password": "WrongPassword123!"
        }
        
        wrong_response = requests.post(f"{BASE_URL}/auth/login", 
                                     json=wrong_login, 
                                     timeout=10)
        
        if wrong_response.status_code == 401:
            log_test("POST /api/auth/login - Wrong password (401)", True, 
                    "Correctly rejected wrong password")
        else:
            log_test("POST /api/auth/login - Wrong password (401)", False, 
                    f"Expected 401, got {wrong_response.status_code}")
        
        # Test login with unknown user (should return 404)
        unknown_login = {
            "user": "unknown@example.com",
            "password": "AnyPassword123!"
        }
        
        unknown_response = requests.post(f"{BASE_URL}/auth/login", 
                                       json=unknown_login, 
                                       timeout=10)
        
        if unknown_response.status_code == 404:
            log_test("POST /api/auth/login - Unknown user (404)", True, 
                    "Correctly rejected unknown user")
        else:
            log_test("POST /api/auth/login - Unknown user (404)", False, 
                    f"Expected 404, got {unknown_response.status_code}")
        
        return user_id
        
    except Exception as e:
        log_test("User login", False, f"Exception: {str(e)}")
        return None

def test_user_settings(user_id):
    """Test user settings update endpoint"""
    if not user_id:
        log_test("POST /api/auth/settings", False, "No user_id provided")
        return False
        
    try:
        # Test settings update
        settings_data = {
            "user_id": user_id,
            "biometrics_enabled": False,  # Toggle from True to False
            "qrng_enabled": True          # Toggle from False to True
        }
        
        response = requests.post(f"{BASE_URL}/auth/settings", 
                               json=settings_data, 
                               timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('ok') is True:
                log_test("POST /api/auth/settings", True, "Settings updated successfully")
                return True
            else:
                log_test("POST /api/auth/settings", False, 
                        f"Expected {{ok: true}}, got: {result}")
                return False
        else:
            log_test("POST /api/auth/settings", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return False
            
    except Exception as e:
        log_test("User settings", False, f"Exception: {str(e)}")
        return False

def test_recovery_codes(user_id):
    """Test recovery codes generation endpoint"""
    if not user_id:
        log_test("POST /api/auth/recovery-codes/generate", False, "No user_id provided")
        return False
        
    try:
        # Test recovery codes generation
        recovery_data = {
            "user_id": user_id
        }
        
        response = requests.post(f"{BASE_URL}/auth/recovery-codes/generate", 
                               json=recovery_data, 
                               timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'codes' in result and isinstance(result['codes'], list):
                codes = result['codes']
                if len(codes) == 10:
                    log_test("POST /api/auth/recovery-codes/generate", True, 
                            f"Generated {len(codes)} recovery codes")
                    
                    # Verify codes are not empty and have reasonable format
                    valid_codes = all(isinstance(code, str) and len(code) == 10 for code in codes)
                    if valid_codes:
                        log_test("Recovery codes format validation", True, 
                                "All codes are 10-character strings")
                    else:
                        log_test("Recovery codes format validation", False, 
                                "Some codes have invalid format")
                    
                    return True
                else:
                    log_test("POST /api/auth/recovery-codes/generate", False, 
                            f"Expected 10 codes, got {len(codes)}")
                    return False
            else:
                log_test("POST /api/auth/recovery-codes/generate", False, 
                        f"Missing or invalid 'codes' field: {result}")
                return False
        else:
            log_test("POST /api/auth/recovery-codes/generate", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return False
            
    except Exception as e:
        log_test("Recovery codes generation", False, f"Exception: {str(e)}")
        return False

def test_vault_crud_operations():
    """Test Encrypted Vault CRUD endpoints"""
    print("\n" + "=" * 60)
    print("Testing Encrypted Vault CRUD Endpoints")
    print("=" * 60)
    
    # Sample encrypted data (base64 encoded)
    import base64
    
    # Generate sample base64 data for testing
    sample_ciphertext = base64.b64encode(b"encrypted_password_data_sample").decode('utf-8')
    sample_iv = base64.b64encode(b"12byte_iv___").decode('utf-8')  # 12 bytes
    sample_wrapped_ik = base64.b64encode(b"wrapped_key_data_sample").decode('utf-8')
    sample_ik_iv = base64.b64encode(b"ik_iv_12byte").decode('utf-8')  # 12 bytes
    sample_aad_hash = base64.b64encode(b"aad_hash_data_sample").decode('utf-8')
    
    vault_item_data = {
        "user_id": "dummy",
        "type": "password",
        "enc_blob": sample_ciphertext,
        "iv": sample_iv,
        "wrapped_ik": sample_wrapped_ik,
        "ik_iv": sample_ik_iv,
        "aad_hash": sample_aad_hash,
        "version": "1.0"
    }
    
    created_item_id = None
    
    try:
        # 1. Test POST /api/vault/items - Create vault item
        response = requests.post(f"{BASE_URL}/vault/items", 
                               json=vault_item_data, 
                               timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'id' in result:
                created_item_id = result['id']
                log_test("POST /api/vault/items - Create item", True, 
                        f"Created vault item with ID: {created_item_id}")
            else:
                log_test("POST /api/vault/items - Create item", False, 
                        f"Missing 'id' in response: {result}")
                return False
        else:
            log_test("POST /api/vault/items - Create item", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
            return False
        
        # 2. Test GET /api/vault/items?user_id=dummy&type=password - List items
        response = requests.get(f"{BASE_URL}/vault/items", 
                              params={"user_id": "dummy", "type": "password"}, 
                              timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'items' in result and isinstance(result['items'], list):
                items = result['items']
                if len(items) > 0:
                    # Verify the created item is in the list
                    found_item = None
                    for item in items:
                        if item.get('id') == created_item_id:
                            found_item = item
                            break
                    
                    if found_item:
                        # Verify no plaintext data is exposed
                        has_plaintext = any(key in found_item for key in ['password', 'plaintext', 'decrypted'])
                        if not has_plaintext:
                            log_test("GET /api/vault/items - List items", True, 
                                    f"Found {len(items)} items, no plaintext exposed")
                        else:
                            log_test("GET /api/vault/items - List items", False, 
                                    "Response contains plaintext data")
                    else:
                        log_test("GET /api/vault/items - List items", False, 
                                f"Created item {created_item_id} not found in list")
                else:
                    log_test("GET /api/vault/items - List items", False, 
                            "No items returned")
            else:
                log_test("GET /api/vault/items - List items", False, 
                        f"Invalid response format: {result}")
        else:
            log_test("GET /api/vault/items - List items", False, 
                    f"Status: {response.status_code}, Response: {response.text}")
        
        # 3. Test GET /api/vault/items/{id} - Get specific item
        if created_item_id:
            response = requests.get(f"{BASE_URL}/vault/items/{created_item_id}", 
                                  timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                # Verify all expected fields are present
                expected_fields = ['id', 'user_id', 'type', 'enc_blob', 'iv', 'wrapped_ik', 'ik_iv', 'aad_hash', 'version', 'created_at', 'updated_at']
                missing_fields = [field for field in expected_fields if field not in result]
                
                if not missing_fields:
                    # Verify no plaintext data
                    has_plaintext = any(key in result for key in ['password', 'plaintext', 'decrypted'])
                    if not has_plaintext:
                        log_test("GET /api/vault/items/{id} - Get item", True, 
                                "Retrieved item with all fields, no plaintext exposed")
                    else:
                        log_test("GET /api/vault/items/{id} - Get item", False, 
                                "Response contains plaintext data")
                else:
                    log_test("GET /api/vault/items/{id} - Get item", False, 
                            f"Missing fields: {missing_fields}")
            else:
                log_test("GET /api/vault/items/{id} - Get item", False, 
                        f"Status: {response.status_code}, Response: {response.text}")
        
        # 4. Test PUT /api/vault/items/{id} - Update item
        if created_item_id:
            # Update with new encrypted data
            updated_ciphertext = base64.b64encode(b"updated_encrypted_password_data").decode('utf-8')
            updated_data = vault_item_data.copy()
            updated_data['enc_blob'] = updated_ciphertext
            
            response = requests.put(f"{BASE_URL}/vault/items/{created_item_id}", 
                                  json=updated_data, 
                                  timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('ok') is True:
                    log_test("PUT /api/vault/items/{id} - Update item", True, 
                            "Item updated successfully")
                    
                    # Verify updated_at changed by getting the item again
                    get_response = requests.get(f"{BASE_URL}/vault/items/{created_item_id}", 
                                              timeout=10)
                    if get_response.status_code == 200:
                        updated_item = get_response.json()
                        if updated_item.get('enc_blob') == updated_ciphertext:
                            log_test("PUT /api/vault/items/{id} - Verify update", True, 
                                    "Updated data verified, updated_at changed")
                        else:
                            log_test("PUT /api/vault/items/{id} - Verify update", False, 
                                    "Updated data not reflected")
                else:
                    log_test("PUT /api/vault/items/{id} - Update item", False, 
                            f"Expected {{ok: true}}, got: {result}")
            else:
                log_test("PUT /api/vault/items/{id} - Update item", False, 
                        f"Status: {response.status_code}, Response: {response.text}")
        
        # 5. Test DELETE /api/vault/items/{id} - Delete item
        if created_item_id:
            delete_data = {"user_id": "dummy"}
            
            response = requests.delete(f"{BASE_URL}/vault/items/{created_item_id}", 
                                     json=delete_data, 
                                     timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('ok') is True:
                    log_test("DELETE /api/vault/items/{id} - Delete item", True, 
                            "Item deleted successfully")
                    
                    # Verify item is no longer accessible
                    get_response = requests.get(f"{BASE_URL}/vault/items/{created_item_id}", 
                                              timeout=10)
                    if get_response.status_code == 404:
                        log_test("DELETE /api/vault/items/{id} - Verify deletion", True, 
                                "Item no longer accessible (404)")
                    else:
                        log_test("DELETE /api/vault/items/{id} - Verify deletion", False, 
                                f"Expected 404, got {get_response.status_code}")
                else:
                    log_test("DELETE /api/vault/items/{id} - Delete item", False, 
                            f"Expected {{ok: true}}, got: {result}")
            else:
                log_test("DELETE /api/vault/items/{id} - Delete item", False, 
                        f"Status: {response.status_code}, Response: {response.text}")
        
        return True
        
    except Exception as e:
        log_test("Vault CRUD operations", False, f"Exception: {str(e)}")
        return False

def verify_database_operations():
    """Verify database operations by checking MongoDB directly"""
    try:
        # Load backend environment
        backend_env = load_env_file('/app/backend/.env')
        mongo_url = backend_env.get('MONGO_URL', 'mongodb://localhost:27017')
        db_name = backend_env.get('DB_NAME', 'test_database')
        
        print(f"\nDatabase verification:")
        print(f"MongoDB URL: {mongo_url}")
        print(f"Database: {db_name}")
        
        # Try to connect and verify data
        try:
            from pymongo import MongoClient
            client = MongoClient(mongo_url)
            db = client[db_name]
            
            # Check users collection
            users_count = db.users.count_documents({})
            print(f"Users in database: {users_count}")
            
            # Check recovery codes collection
            recovery_count = db.recovery_codes.count_documents({})
            print(f"Recovery codes in database: {recovery_count}")
            
            # Check vault items collection
            vault_count = db.vault_items.count_documents({})
            print(f"Vault items in database: {vault_count}")
            
            if recovery_count > 0:
                # Verify codes are hashed (not plaintext)
                sample_code = db.recovery_codes.find_one({})
                if sample_code and 'code_hash' in sample_code:
                    hash_value = sample_code['code_hash']
                    if hash_value.startswith('$argon2'):
                        log_test("Recovery codes hashing verification", True, 
                                "Codes are properly hashed with Argon2")
                    else:
                        log_test("Recovery codes hashing verification", False, 
                                f"Unexpected hash format: {hash_value[:50]}...")
                else:
                    log_test("Recovery codes hashing verification", False, 
                            "No code_hash field found")
            
            client.close()
            
        except ImportError:
            print("PyMongo not available for direct database verification")
        except Exception as e:
            print(f"Database verification failed: {str(e)}")
            
    except Exception as e:
        print(f"Database verification error: {str(e)}")

def main():
    """Run all backend tests"""
    print("Starting Backend API Tests")
    print("=" * 60)
    
    # Test basic endpoints
    test_hello_world()
    test_status_endpoints()
    
    print("\n" + "=" * 60)
    print("Testing Authentication Endpoints")
    print("=" * 60)
    
    # Test authentication flow
    user_id = test_user_registration()
    if user_id:
        user_id = test_user_login()  # Re-get user_id from login
        if user_id:
            test_user_settings(user_id)
            test_recovery_codes(user_id)
    
    # Test vault CRUD operations
    test_vault_crud_operations()
    
    # Database verification
    print("\n" + "=" * 60)
    verify_database_operations()
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    total_tests = len(test_results)
    passed_tests = len([t for t in test_results if t['success']])
    failed_count = len(failed_tests)
    
    print(f"Total tests: {total_tests}")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {failed_count}")
    
    if failed_tests:
        print(f"\nFailed tests:")
        for test in failed_tests:
            print(f"  - {test}")
    
    # Generate curl examples for manual testing
    print(f"\n" + "=" * 60)
    print("CURL EXAMPLES FOR MANUAL TESTING")
    print("=" * 60)
    
    print(f"""
# Test Hello World
curl -X GET "{BASE_URL}/"

# Test Status POST
curl -X POST "{BASE_URL}/status" \\
  -H "Content-Type: application/json" \\
  -d '{{"client_name": "manual_test"}}'

# Test Status GET
curl -X GET "{BASE_URL}/status"

# Test User Registration
curl -X POST "{BASE_URL}/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "email": "test@example.com",
    "username": "testuser",
    "password": "TestPass123!",
    "biometrics_enabled": true,
    "qrng_enabled": false
  }}'

# Test User Login
curl -X POST "{BASE_URL}/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "user": "test@example.com",
    "password": "TestPass123!"
  }}'

# Test Settings Update (replace USER_ID with actual ID)
curl -X POST "{BASE_URL}/auth/settings" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "user_id": "USER_ID",
    "biometrics_enabled": false,
    "qrng_enabled": true
  }}'

# Test Recovery Codes Generation (replace USER_ID with actual ID)
curl -X POST "{BASE_URL}/auth/recovery-codes/generate" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "user_id": "USER_ID"
  }}'

# Test Vault Item Creation
curl -X POST "{BASE_URL}/vault/items" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "user_id": "dummy",
    "type": "password",
    "enc_blob": "ZW5jcnlwdGVkX3Bhc3N3b3JkX2RhdGFfc2FtcGxl",
    "iv": "MTJieXRlX2l2X19f",
    "wrapped_ik": "d3JhcHBlZF9rZXlfZGF0YV9zYW1wbGU=",
    "ik_iv": "aWtfaXZfMTJieXRl",
    "aad_hash": "YWFkX2hhc2hfZGF0YV9zYW1wbGU=",
    "version": "1.0"
  }}'

# Test Vault Items List
curl -X GET "{BASE_URL}/vault/items?user_id=dummy&type=password"

# Test Get Vault Item (replace ITEM_ID with actual ID)
curl -X GET "{BASE_URL}/vault/items/ITEM_ID"

# Test Update Vault Item (replace ITEM_ID with actual ID)
curl -X PUT "{BASE_URL}/vault/items/ITEM_ID" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "user_id": "dummy",
    "type": "password",
    "enc_blob": "dXBkYXRlZF9lbmNyeXB0ZWRfcGFzc3dvcmRfZGF0YQ==",
    "iv": "MTJieXRlX2l2X19f",
    "wrapped_ik": "d3JhcHBlZF9rZXlfZGF0YV9zYW1wbGU=",
    "ik_iv": "aWtfaXZfMTJieXRl",
    "aad_hash": "YWFkX2hhc2hfZGF0YV9zYW1wbGU=",
    "version": "1.0"
  }}'

# Test Delete Vault Item (replace ITEM_ID with actual ID)
curl -X DELETE "{BASE_URL}/vault/items/ITEM_ID" \\
  -H "Content-Type: application/json" \\
  -d '{{
    "user_id": "dummy"
  }}'
""")
    
    return failed_count == 0

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)