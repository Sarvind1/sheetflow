import { create } from 'zustand';
import {
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from 'reactflow';
import type { Workflow } from '../types';
import { workflowApi } from '../services/api';

interface WorkflowState {
  // Current workflow
  workflow: Workflow | null;
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  isModified: boolean;
  isSaving: boolean;
  isLoading: boolean;

  // Actions
  setWorkflow: (workflow: Workflow) => void;
  createNewWorkflow: (name: string, description?: string) => void;
  saveWorkflow: () => Promise<void>;
  loadWorkflow: (id: string) => Promise<void>;

  // Node operations
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: string, position: { x: number; y: number }) => void;
  updateNodeData: (nodeId: string, data: Record<string, any>) => void;
  deleteNode: (nodeId: string) => void;
  setSelectedNode: (nodeId: string | null) => void;

  // Utility
  clearWorkflow: () => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  workflow: null,
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isModified: false,
  isSaving: false,
  isLoading: false,

  setWorkflow: (workflow) => {
    set({
      workflow,
      nodes: workflow.nodes,
      edges: workflow.edges,
      isModified: false,
    });
  },

  createNewWorkflow: (name, description) => {
    const newWorkflow: Workflow = {
      id: '',
      name,
      description,
      nodes: [],
      edges: [],
    };
    set({
      workflow: newWorkflow,
      nodes: [],
      edges: [],
      isModified: true,
    });
  },

  saveWorkflow: async () => {
    const { workflow, nodes, edges } = get();
    if (!workflow) return;

    set({ isSaving: true });
    try {
      const workflowData = {
        name: workflow.name,
        description: workflow.description,
        nodes: nodes.map(n => ({
          id: n.id,
          type: n.type || 'custom',
          position: n.position,
          data: n.data,
        })),
        edges: edges.map(e => ({
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle || undefined,
          targetHandle: e.targetHandle || undefined,
        })),
      };

      let savedWorkflow: Workflow;
      if (workflow.id) {
        savedWorkflow = await workflowApi.update(workflow.id, workflowData);
      } else {
        savedWorkflow = await workflowApi.create(workflowData);
      }

      set({
        workflow: savedWorkflow,
        isModified: false,
        isSaving: false,
      });
    } catch (error) {
      console.error('Failed to save workflow:', error);
      set({ isSaving: false });
      throw error;
    }
  },

  loadWorkflow: async (id) => {
    set({ isLoading: true });
    try {
      const workflow = await workflowApi.get(id);
      set({
        workflow,
        nodes: workflow.nodes,
        edges: workflow.edges,
        isModified: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to load workflow:', error);
      set({ isLoading: false });
      throw error;
    }
  },

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
      isModified: true,
    });
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
      isModified: true,
    });
  },

  onConnect: (connection) => {
    set({
      edges: addEdge(connection, get().edges),
      isModified: true,
    });
  },

  addNode: (type, position) => {
    const newNode: Node = {
      id: `${type}_${Date.now()}`,
      type: 'custom',
      position,
      data: {
        type,
        label: type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      },
    };

    set({
      nodes: [...get().nodes, newNode],
      isModified: true,
    });
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
      isModified: true,
    });
  },

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      ),
      selectedNodeId: get().selectedNodeId === nodeId ? null : get().selectedNodeId,
      isModified: true,
    });
  },

  setSelectedNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  clearWorkflow: () => {
    set({
      workflow: null,
      nodes: [],
      edges: [],
      selectedNodeId: null,
      isModified: false,
    });
  },
}));
