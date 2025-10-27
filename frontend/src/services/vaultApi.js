import axios from 'axios';
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export async function createVaultItem(item) {
  const { data } = await axios.post(`${API}/vault/items`, item);
  return data;
}
export async function listVaultItems(user_id, type) {
  const { data } = await axios.get(`${API}/vault/items`, { params: { user_id, type } });
  return data.items || [];
}
export async function getVaultItem(id) {
  const { data } = await axios.get(`${API}/vault/items/${id}`);
  return data;
}
export async function updateVaultItem(id, item) {
  const { data } = await axios.put(`${API}/vault/items/${id}`, item);
  return data;
}
export async function deleteVaultItem(id, user_id) {
  const { data } = await axios.delete(`${API}/vault/items/${id}`, { data: { user_id } });
  return data;
}
