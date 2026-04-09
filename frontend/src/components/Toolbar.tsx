import { useState } from 'react';
import { Save, Play, FolderOpen, Plus, AlertCircle } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { runApi, workflowApi } from '../services/api';
import type { Workflow } from '../types';

const Toolbar = () => {
  const workflow = useWorkflowStore((state) => state.workflow);
  const isModified = useWorkflowStore((state) => state.isModified);
  const isSaving = useWorkflowStore((state) => state.isSaving);
  const saveWorkflow = useWorkflowStore((state) => state.saveWorkflow);
  const setWorkflow = useWorkflowStore((state) => state.setWorkflow);
  const createNewWorkflow = useWorkflowStore((state) => state.createNewWorkflow);

  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<string | null>(null);

  const handleNew = () => {
    setShowNewDialog(true);
  };

  const handleCreateNew = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;

    createNewWorkflow(name, description);
    setShowNewDialog(false);
  };

  const handleSave = async () => {
    try {
      await saveWorkflow();
      alert('Workflow saved successfully!');
    } catch (error: any) {
      alert(`Failed to save workflow: ${error.message}`);
    }
  };

  const handleLoad = async () => {
    try {
      const loadedWorkflows = await workflowApi.list();
      setWorkflows(loadedWorkflows);
      setShowLoadDialog(true);
    } catch (error: any) {
      alert(`Failed to load workflows: ${error.message}`);
    }
  };

  const handleSelectWorkflow = async (workflowId: string) => {
    try {
      const loadedWorkflow = await workflowApi.get(workflowId);
      setWorkflow(loadedWorkflow);
      setShowLoadDialog(false);
    } catch (error: any) {
      alert(`Failed to load workflow: ${error.message}`);
    }
  };

  const handleExecute = async () => {
    if (!workflow?.id) {
      alert('Please save the workflow before executing');
      return;
    }

    setIsExecuting(true);
    setExecutionResult(null);
    try {
      const run = await runApi.execute(workflow.id);
      setExecutionResult(
        `Execution ${run.status}! Completed ${run.completed_nodes}/${run.total_nodes} nodes.`
      );
    } catch (error: any) {
      setExecutionResult(`Execution failed: ${error.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <>
      <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
        <div className="flex items-center space-x-2">
          <h1 className="text-xl font-bold text-gray-800">SheetFlow</h1>
          {workflow && (
            <div className="ml-4 text-sm">
              <span className="text-gray-600">{workflow.name}</span>
              {isModified && <span className="text-orange-500 ml-2">• Modified</span>}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleNew}
            className="
              flex items-center px-3 py-1.5 bg-white border border-gray-300
              rounded hover:bg-gray-50 transition-colors text-sm
            "
          >
            <Plus size={16} className="mr-1.5" />
            New
          </button>

          <button
            onClick={handleLoad}
            className="
              flex items-center px-3 py-1.5 bg-white border border-gray-300
              rounded hover:bg-gray-50 transition-colors text-sm
            "
          >
            <FolderOpen size={16} className="mr-1.5" />
            Load
          </button>

          <button
            onClick={handleSave}
            disabled={!isModified || isSaving}
            className="
              flex items-center px-3 py-1.5 bg-blue-500 text-white
              rounded hover:bg-blue-600 transition-colors text-sm
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <Save size={16} className="mr-1.5" />
            {isSaving ? 'Saving...' : 'Save'}
          </button>

          <button
            onClick={handleExecute}
            disabled={!workflow?.id || isExecuting}
            className="
              flex items-center px-3 py-1.5 bg-green-500 text-white
              rounded hover:bg-green-600 transition-colors text-sm
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <Play size={16} className="mr-1.5" />
            {isExecuting ? 'Running...' : 'Run'}
          </button>
        </div>
      </div>

      {executionResult && (
        <div
          className={`
            px-4 py-2 text-sm flex items-center
            ${executionResult.includes('failed') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}
          `}
        >
          <AlertCircle size={16} className="mr-2" />
          {executionResult}
          <button
            onClick={() => setExecutionResult(null)}
            className="ml-auto text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* New Workflow Dialog */}
      {showNewDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <h3 className="text-lg font-bold mb-4">Create New Workflow</h3>
            <form onSubmit={handleCreateNew}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Workflow Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="My Workflow"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Optional description"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewDialog(false)}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Load Workflow Dialog */}
      {showLoadDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96 max-h-[80vh] overflow-hidden flex flex-col">
            <h3 className="text-lg font-bold mb-4">Load Workflow</h3>
            <div className="flex-1 overflow-y-auto">
              {workflows.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No workflows found
                </div>
              ) : (
                <div className="space-y-2">
                  {workflows.map((wf) => (
                    <button
                      key={wf.id}
                      onClick={() => handleSelectWorkflow(wf.id)}
                      className="
                        w-full text-left p-3 border border-gray-200 rounded
                        hover:border-blue-500 hover:bg-blue-50 transition-colors
                      "
                    >
                      <div className="font-medium text-gray-800">{wf.name}</div>
                      {wf.description && (
                        <div className="text-sm text-gray-500 mt-1">{wf.description}</div>
                      )}
                      <div className="text-xs text-gray-400 mt-1">
                        {wf.nodes.length} nodes • {wf.edges.length} connections
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-4 pt-4 border-t">
              <button
                onClick={() => setShowLoadDialog(false)}
                className="w-full px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Toolbar;
