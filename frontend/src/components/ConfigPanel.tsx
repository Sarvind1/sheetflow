import { useState } from 'react';
import { X } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { nodeTypeConfigs } from '../config/nodeTypes';
import ExcelBrowser from './ExcelBrowser';

interface ConfigPanelProps {
  nodeId: string;
}

const ConfigPanel = ({ nodeId }: ConfigPanelProps) => {
  const node = useWorkflowStore((state) => state.nodes.find((n) => n.id === nodeId));
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const setSelectedNode = useWorkflowStore((state) => state.setSelectedNode);
  const [showFileBrowser, setShowFileBrowser] = useState<string | null>(null);

  if (!node) return null;

  const nodeType = node.data.type;
  const config = nodeTypeConfigs[nodeType];

  if (!config) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-4">
        <div className="text-red-500">Unknown node type: {nodeType}</div>
      </div>
    );
  }

  const handleChange = (fieldName: string, value: any) => {
    updateNodeData(nodeId, { [fieldName]: value });
  };

  const handleClose = () => {
    setSelectedNode(null);
  };

  const handleFileSelect = (fieldName: string, path: string) => {
    handleChange(fieldName, path);
    setShowFileBrowser(null);
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">Configure Node</h3>
        <button
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="mb-4 p-3 bg-gray-50 rounded">
        <div className="flex items-center mb-2">
          <div
            className="w-3 h-3 rounded-full mr-2"
            style={{ backgroundColor: config.color }}
          />
          <div className="font-semibold text-sm">{config.label}</div>
        </div>
        <div className="text-xs text-gray-500">{nodeId}</div>
      </div>

      {showFileBrowser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <ExcelBrowser
              onSelect={(path) => handleFileSelect(showFileBrowser, path)}
              onClose={() => setShowFileBrowser(null)}
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        {config.fields.map((field) => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>

            {field.type === 'text' && (
              <input
                type="text"
                value={node.data[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                className="
                  w-full px-3 py-2 border border-gray-300 rounded
                  focus:outline-none focus:ring-2 focus:ring-blue-500
                  text-sm
                "
              />
            )}

            {field.type === 'number' && (
              <input
                type="number"
                value={node.data[field.name] || ''}
                onChange={(e) => handleChange(field.name, parseFloat(e.target.value))}
                placeholder={field.placeholder}
                className="
                  w-full px-3 py-2 border border-gray-300 rounded
                  focus:outline-none focus:ring-2 focus:ring-blue-500
                  text-sm
                "
              />
            )}

            {field.type === 'select' && (
              <select
                value={node.data[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                className="
                  w-full px-3 py-2 border border-gray-300 rounded
                  focus:outline-none focus:ring-2 focus:ring-blue-500
                  text-sm
                "
              >
                <option value="">Select {field.label}</option>
                {field.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}

            {field.type === 'file' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={node.data[field.name] || ''}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="
                    w-full px-3 py-2 border border-gray-300 rounded
                    focus:outline-none focus:ring-2 focus:ring-blue-500
                    text-sm
                  "
                />
                <button
                  onClick={() => setShowFileBrowser(field.name)}
                  className="
                    w-full px-3 py-2 bg-gray-100 hover:bg-gray-200
                    border border-gray-300 rounded text-sm
                    transition-colors
                  "
                >
                  Browse...
                </button>
              </div>
            )}
          </div>
        ))}

        {config.fields.length === 0 && (
          <div className="text-sm text-gray-500 italic">
            This node requires no configuration.
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          <p className="mb-1">
            <span className="font-semibold">Category:</span> {config.category}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConfigPanel;
