export interface Node {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: Record<string, any>;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  nodes: Node[];
  edges: Edge[];
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowCreate {
  name: string;
  description?: string;
  nodes?: Node[];
  edges?: Edge[];
}

export interface NodeResult {
  node_id: string;
  status: 'running' | 'success' | 'error';
  start_time: string;
  end_time?: string;
  output?: string;
  error?: string;
}

export interface WorkflowRun {
  id: string;
  workflow_id: string;
  workflow_name: string;
  status: 'running' | 'success' | 'error';
  start_time: string;
  end_time?: string;
  node_results: NodeResult[];
  total_nodes: number;
  completed_nodes: number;
}

export interface WorkbookInfo {
  sheet_names: string[];
  tables: string[];
  named_ranges: string[];
}

export interface FileInfo {
  name: string;
  path: string;
  is_directory: boolean;
  size?: number;
}

export interface BrowseResponse {
  current_path: string;
  parent_path: string;
  items: FileInfo[];
}

export interface NodeTypeConfig {
  label: string;
  category: 'data' | 'excel' | 'transform' | 'output';
  color: string;
  icon: string;
  fields: {
    name: string;
    type: 'text' | 'select' | 'file' | 'number';
    label: string;
    placeholder?: string;
    options?: string[];
    required?: boolean;
  }[];
}

export type NodeTypes = Record<string, NodeTypeConfig>;
