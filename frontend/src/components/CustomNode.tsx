import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { Trash2 } from 'lucide-react';
import { nodeTypeConfigs } from '../config/nodeTypes';
import { useWorkflowStore } from '../store/workflowStore';

const CustomNode = ({ id, data, selected }: NodeProps) => {
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const setSelectedNode = useWorkflowStore((state) => state.setSelectedNode);

  const nodeType = data.type;
  const config = nodeTypeConfigs[nodeType];

  if (!config) {
    return <div>Unknown node type: {nodeType}</div>;
  }

  const handleClick = () => {
    setSelectedNode(id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNode(id);
  };

  return (
    <div
      onClick={handleClick}
      className={`
        px-4 py-3 rounded-lg border-2 bg-white shadow-md min-w-[180px]
        transition-all duration-200 cursor-pointer
        ${selected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300 hover:border-gray-400'}
      `}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="w-3 h-3 !bg-gray-400"
      />

      <div className="flex items-center justify-between mb-2">
        <div
          className="w-2 h-2 rounded-full mr-2"
          style={{ backgroundColor: config.color }}
        />
        <div className="flex-1 font-semibold text-sm text-gray-800">
          {config.label}
        </div>
        <button
          onClick={handleDelete}
          className="text-gray-400 hover:text-red-500 transition-colors p-1"
          title="Delete node"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Display configured fields */}
      <div className="text-xs text-gray-600 space-y-1">
        {config.fields.slice(0, 2).map((field) => {
          const value = data[field.name];
          if (value) {
            return (
              <div key={field.name} className="truncate">
                <span className="font-medium">{field.label}:</span>{' '}
                <span className="text-gray-500">{String(value)}</span>
              </div>
            );
          }
          return null;
        })}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="w-3 h-3 !bg-gray-400"
      />
    </div>
  );
};

export default memo(CustomNode);
