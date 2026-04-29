import axios from "axios";

const API = "http://localhost:5000";

export const transcribe = (fd, key) =>
  axios.post(`${API}/transcribe`, fd, { headers: { "x-api-key": key } });

export const getSuggestions = (data) => axios.post(`${API}/suggestions`, data);

export const expandSuggestion = (data) => axios.post(`${API}/expand`, data);

export const askChat = (data) => axios.post(`${API}/chat`, data);
