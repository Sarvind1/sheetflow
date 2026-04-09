import axios from 'axios';
import type {
  Workflow,
  WorkflowCreate,
  WorkflowRun,
  WorkbookInfo,
  BrowseResponse
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Workflow APIs
export const workflowApi = {
  list: async (): Promise<Workflow[]> => {
    const response = await api.get('/api/workflows');
    return response.data;
  },

  get: async (id: string): Promise<Workflow> => {
    const response = await api.get(`/api/workflows/${id}`);
    return response.data;
  },

  create: async (workflow: WorkflowCreate): Promise<Workflow> => {
    const response = await api.post('/api/workflows', workflow);
    return response.data;
  },

  update: async (id: string, workflow: Partial<WorkflowCreate>): Promise<Workflow> => {
    const response = await api.put(`/api/workflows/${id}`, workflow);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/workflows/${id}`);
  },
};

// Excel APIs
export const excelApi = {
  analyze: async (filePath: string): Promise<WorkbookInfo> => {
    const response = await api.post('/api/excel/analyze', { file_path: filePath });
    return response.data;
  },

  browse: async (path?: string): Promise<BrowseResponse> => {
    const response = await api.get('/api/excel/browse', { params: { path } });
    return response.data;
  },

  listDrives: async (): Promise<{ drives: { name: string; path: string }[] }> => {
    const response = await api.get('/api/excel/drives');
    return response.data;
  },
};

// Run APIs
export const runApi = {
  list: async (): Promise<WorkflowRun[]> => {
    const response = await api.get('/api/runs');
    return response.data;
  },

  execute: async (workflowId: string): Promise<WorkflowRun> => {
    const response = await api.post(`/api/runs/execute/${workflowId}`);
    return response.data;
  },

  getStatus: async (runId: string): Promise<WorkflowRun> => {
    const response = await api.get(`/api/runs/${runId}/status`);
    return response.data;
  },
};

export default api;
