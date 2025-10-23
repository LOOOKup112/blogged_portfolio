import axios from "axios";
import { BASE_URL } from "../constants";

const api = axios.create({
  baseURL: BASE_URL + "/api",
  headers: { "Content-Type": "application/json" }
});

export default api;
