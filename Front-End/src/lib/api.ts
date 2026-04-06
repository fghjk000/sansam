import axios from 'axios';

export const API = axios.create({
  baseURL: 'http://localhost:8080/api', // ← 상대 경로
  withCredentials: true, // ← 쿠키 포함
});
