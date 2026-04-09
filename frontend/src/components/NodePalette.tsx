import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { nodeTypeConfigs, nodeCategories } from '../config/nodeTypes';
import { useWorkflowStore } from '../store/workflowStore';

const NodePalette = () => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(['data', 'excel', 'output'])
  );
  const addNode = useWorkflowStore((state) => state.addNode);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleAddNode = (nodeType: string) => {
    // Add node at center of canvas
    addNode(nodeType, { x: 250, y: 150 });
  };

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto relative z-10">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Node Palette</h2>

      {nodeCategories.map((category) => {
        const isExpanded = expandedCategories.has(category.id);
        const nodesInCategory = Object.entries(nodeTypeConfigs).filter(
          ([_, config]) => config.category === category.id
        );

        return (
          <div key={category.id} className="mb-4">
            <button
              onClick={() => toggleCategory(category.id)}
              className="flex items-center w-full text-left font-semibold text-sm text-gray-700 hover:text-gray-900 mb-2"
            >
              {isExpanded ? (
                <ChevronDown size={16} className="mr-1" />
              ) : (
                <ChevronRight size={16} className="mr-1" />
              )}
              <div
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: category.color }}
              />
              {category.label}
            </button>

            {isExpanded && (
              <div className="space-y-2 ml-6">
                {nodesInCategory.map(([nodeType, config]) => (
                  <div
                    key={nodeType}
                    draggable
                    onDragStart={(e) => onDragStart(e, nodeType)}
                    onClick={() => handleAddNode(nodeType)}
                    className="
                      px-3 py-2 bg-white border border-gray-300 rounded
                      cursor-pointer hover:border-gray-400 hover:shadow-sm
                      transition-all duration-150 text-sm relative
                    "
                    title={`Drag to canvas or click to add`}
                  >
                    <div className="font-medium text-gray-800">{config.label}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {config.fields.length === 0
                        ? 'No configuration'
                        : `${config.fields.length} field${config.fields.length > 1 ? 's' : ''}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-gray-600">
        <p className="font-semibold mb-1">💡 Tip:</p>
        <p>Drag nodes to the canvas or click to add them at the center.</p>
      </div>
    </div>
  );
};

export default NodePalette;
