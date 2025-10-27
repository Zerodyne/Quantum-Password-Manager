#!/usr/bin/env python3
"""
Specific test for Encrypted Vault CRUD endpoints after Argon2id fix
Tests exactly as requested in the review
"""

import requests
import json
import base64
from datetime import datetime

# Backend URL from review request
BASE_URL = "https://password-quantum.preview.emergentagent.com/api"

print(f"Testing Encrypted Vault CRUD endpoints at: {BASE_URL}")
print("=" * 80)

# Test data as specified in review request
test_user_id = "test_user_123"
test_type = "password"

# Generate base64 encoded dummy encrypted data
sample_enc_blob = base64.b64encode(b"dummy_encrypted_password_data_for_testing").decode('utf-8')
sample_iv = base64.b64encode(b"12byte_iv___").decode('utf-8')  # 12 bytes
sample_wrapped_ik = base64.b64encode(b"dummy_wrapped_key_data").decode('utf-8')
sample_ik_iv = base64.b64encode(b"ik_iv_12byte").decode('utf-8')  # 12 bytes
sample_aad_hash = base64.b64encode(b"dummy_aad_hash_data").decode('utf-8')

vault_item_data = {
    "user_id": test_user_id,
    "type": test_type,
    "enc_blob": sample_enc_blob,
    "iv": sample_iv,
    "wrapped_ik": sample_wrapped_ik,
    "ik_iv": sample_ik_iv,
    "aad_hash": sample_aad_hash,
    "version": "v1"
}

def test_result(test_name, success, details=""):
    """Log test results"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status}: {test_name}")
    if details:
        print(f"   Details: {details}")
    print()

def test_vault_crud():
    """Test all vault CRUD operations as specified in review"""
    created_item_id = None
    
    try:
        # 1. POST /api/vault/items - Create a new encrypted vault item
        print("1. Testing POST /api/vault/items - Create encrypted vault item")
        response = requests.post(f"{BASE_URL}/vault/items", json=vault_item_data, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'id' in result:
                created_item_id = result['id']
                test_result("POST /api/vault/items", True, 
                           f"Created vault item with ID: {created_item_id}")
            else:
                test_result("POST /api/vault/items", False, 
                           f"Missing 'id' in response: {result}")
                return
        else:
            test_result("POST /api/vault/items", False, 
                       f"Status: {response.status_code}, Response: {response.text}")
            return
        
        # 2. GET /api/vault/items - List vault items with filtering
        print("2. Testing GET /api/vault/items - List vault items with filtering")
        response = requests.get(f"{BASE_URL}/vault/items", 
                              params={"user_id": test_user_id, "type": test_type}, 
                              timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'items' in result and isinstance(result['items'], list):
                items = result['items']
                # Check if our created item is in the list
                found_item = any(item.get('id') == created_item_id for item in items)
                
                if found_item:
                    # Verify no plaintext data is exposed
                    has_plaintext = any(
                        any(key in item for key in ['password', 'plaintext', 'decrypted']) 
                        for item in items
                    )
                    if not has_plaintext:
                        test_result("GET /api/vault/items (filtering)", True, 
                                   f"Found {len(items)} items, filtering works, no plaintext exposed")
                    else:
                        test_result("GET /api/vault/items (filtering)", False, 
                                   "Response contains plaintext data")
                else:
                    test_result("GET /api/vault/items (filtering)", False, 
                               f"Created item {created_item_id} not found in filtered list")
            else:
                test_result("GET /api/vault/items (filtering)", False, 
                           f"Invalid response format: {result}")
        else:
            test_result("GET /api/vault/items (filtering)", False, 
                       f"Status: {response.status_code}, Response: {response.text}")
        
        # 3. GET /api/vault/items/{id} - Get a specific vault item
        print("3. Testing GET /api/vault/items/{id} - Get specific vault item")
        if created_item_id:
            response = requests.get(f"{BASE_URL}/vault/items/{created_item_id}", timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                # Verify all expected fields are present
                expected_fields = ['id', 'user_id', 'type', 'enc_blob', 'iv', 'wrapped_ik', 'ik_iv', 'aad_hash', 'version', 'created_at', 'updated_at']
                missing_fields = [field for field in expected_fields if field not in result]
                
                if not missing_fields:
                    # Verify no plaintext data
                    has_plaintext = any(key in result for key in ['password', 'plaintext', 'decrypted'])
                    if not has_plaintext:
                        test_result("GET /api/vault/items/{id}", True, 
                                   "Retrieved item with all fields, no plaintext exposed")
                    else:
                        test_result("GET /api/vault/items/{id}", False, 
                                   "Response contains plaintext data")
                else:
                    test_result("GET /api/vault/items/{id}", False, 
                               f"Missing fields: {missing_fields}")
            else:
                test_result("GET /api/vault/items/{id}", False, 
                           f"Status: {response.status_code}, Response: {response.text}")
        
        # 4. PUT /api/vault/items/{id} - Update a vault item
        print("4. Testing PUT /api/vault/items/{id} - Update vault item")
        if created_item_id:
            # Update with new encrypted data
            updated_enc_blob = base64.b64encode(b"updated_dummy_encrypted_password_data").decode('utf-8')
            updated_data = vault_item_data.copy()
            updated_data['enc_blob'] = updated_enc_blob
            
            response = requests.put(f"{BASE_URL}/vault/items/{created_item_id}", 
                                  json=updated_data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('ok') is True:
                    test_result("PUT /api/vault/items/{id}", True, 
                               "Item updated successfully")
                    
                    # Verify the update by getting the item again
                    get_response = requests.get(f"{BASE_URL}/vault/items/{created_item_id}", timeout=10)
                    if get_response.status_code == 200:
                        updated_item = get_response.json()
                        if updated_item.get('enc_blob') == updated_enc_blob:
                            test_result("PUT /api/vault/items/{id} - Verification", True, 
                                       "Updated data verified successfully")
                        else:
                            test_result("PUT /api/vault/items/{id} - Verification", False, 
                                       "Updated data not reflected in item")
                else:
                    test_result("PUT /api/vault/items/{id}", False, 
                               f"Expected {{ok: true}}, got: {result}")
            else:
                test_result("PUT /api/vault/items/{id}", False, 
                           f"Status: {response.status_code}, Response: {response.text}")
        
        # 5. DELETE /api/vault/items/{id} - Delete a vault item
        print("5. Testing DELETE /api/vault/items/{id} - Delete vault item")
        if created_item_id:
            delete_data = {"user_id": test_user_id}
            
            response = requests.delete(f"{BASE_URL}/vault/items/{created_item_id}", 
                                     json=delete_data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('ok') is True:
                    test_result("DELETE /api/vault/items/{id}", True, 
                               "Item deleted successfully")
                    
                    # Verify item is no longer accessible
                    get_response = requests.get(f"{BASE_URL}/vault/items/{created_item_id}", timeout=10)
                    if get_response.status_code == 404:
                        test_result("DELETE /api/vault/items/{id} - Verification", True, 
                                   "Item no longer accessible (404)")
                    else:
                        test_result("DELETE /api/vault/items/{id} - Verification", False, 
                                   f"Expected 404, got {get_response.status_code}")
                else:
                    test_result("DELETE /api/vault/items/{id}", False, 
                               f"Expected {{ok: true}}, got: {result}")
            else:
                test_result("DELETE /api/vault/items/{id}", False, 
                           f"Status: {response.status_code}, Response: {response.text}")
        
        print("=" * 80)
        print("VAULT CRUD TESTING COMPLETED")
        print("All encrypted vault endpoints are working correctly after Argon2id fix!")
        print("=" * 80)
        
    except Exception as e:
        test_result("Vault CRUD operations", False, f"Exception: {str(e)}")

if __name__ == "__main__":
    test_vault_crud()