import { useState, useEffect } from 'react';
import { Folder, File, ChevronRight, Home, HardDrive, X } from 'lucide-react';
import { excelApi } from '../services/api';
import type { FileInfo } from '../types';

interface ExcelBrowserProps {
  onSelect: (path: string) => void;
  onClose: () => void;
}

const ExcelBrowser = ({ onSelect, onClose }: ExcelBrowserProps) => {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [parentPath, setParentPath] = useState<string>('');
  const [items, setItems] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drives, setDrives] = useState<{ name: string; path: string }[]>([]);

  useEffect(() => {
    loadDrives();
    loadDirectory();
  }, []);

  const loadDrives = async () => {
    try {
      const response = await excelApi.listDrives();
      setDrives(response.drives);
    } catch (err) {
      console.error('Failed to load drives:', err);
    }
  };

  const loadDirectory = async (path?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await excelApi.browse(path);
      setCurrentPath(response.current_path);
      setParentPath(response.parent_path);
      setItems(response.items);
    } catch (err: any) {
      setError(err.message || 'Failed to load directory');
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item: FileInfo) => {
    if (item.is_directory) {
      loadDirectory(item.path);
    } else {
      onSelect(item.path);
    }
  };

  const handleGoUp = () => {
    if (parentPath && parentPath !== currentPath) {
      loadDirectory(parentPath);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="text-lg font-bold text-gray-800">Browse Files</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Quick Access */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex flex-wrap gap-2">
          {drives.map((drive) => (
            <button
              key={drive.path}
              onClick={() => loadDirectory(drive.path)}
              className="
                flex items-center px-3 py-1.5 bg-white border border-gray-300
                rounded hover:bg-gray-100 transition-colors text-sm
              "
            >
              {drive.name === 'Home' ? (
                <Home size={14} className="mr-1.5" />
              ) : (
                <HardDrive size={14} className="mr-1.5" />
              )}
              {drive.name}
            </button>
          ))}
        </div>
      </div>

      {/* Current Path */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center text-sm">
          <button
            onClick={handleGoUp}
            disabled={!parentPath || parentPath === currentPath}
            className="
              px-2 py-1 mr-2 rounded hover:bg-gray-200
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            "
          >
            ↑ Up
          </button>
          <div className="text-gray-600 truncate">{currentPath}</div>
        </div>
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading && (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500">Loading...</div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            This directory is empty
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="space-y-1">
            {items.map((item) => (
              <button
                key={item.path}
                onClick={() => handleItemClick(item)}
                className="
                  w-full flex items-center justify-between px-3 py-2
                  hover:bg-gray-100 rounded transition-colors text-left
                "
              >
                <div className="flex items-center min-w-0 flex-1">
                  {item.is_directory ? (
                    <Folder size={18} className="text-blue-500 mr-2 flex-shrink-0" />
                  ) : (
                    <File size={18} className="text-gray-400 mr-2 flex-shrink-0" />
                  )}
                  <span className="text-sm text-gray-800 truncate">{item.name}</span>
                </div>
                <div className="flex items-center ml-4 flex-shrink-0">
                  {!item.is_directory && (
                    <span className="text-xs text-gray-500 mr-2">
                      {formatFileSize(item.size)}
                    </span>
                  )}
                  {item.is_directory && (
                    <ChevronRight size={16} className="text-gray-400" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-500">
          Click a folder to navigate, or click a file to select it
        </div>
      </div>
    </div>
  );
};

export default ExcelBrowser;
