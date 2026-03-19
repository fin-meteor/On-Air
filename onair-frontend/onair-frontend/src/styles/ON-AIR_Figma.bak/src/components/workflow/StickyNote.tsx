import React, { useState } from 'react';
import { NodeProps } from 'reactflow';
import { GripVertical } from 'lucide-react';

export function StickyNote({ data, selected }: NodeProps) {
  const [text, setText] = useState(data.text || '');

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (data.onTextChange) {
      data.onTextChange(e.target.value);
    }
  };

  return (
    <div 
      className={`bg-[#FFE99C] rounded-lg shadow-md transition-all ${
        selected ? 'ring-2 ring-[#00AEEF]' : ''
      }`}
      style={{ minWidth: 200, minHeight: 150 }}
    >
      {/* Handle for dragging */}
      <div className="flex items-center justify-center py-1 cursor-move bg-[#FFD966] rounded-t-lg">
        <GripVertical className="w-4 h-4 text-gray-600" />
      </div>

      {/* Text Area */}
      <textarea
        value={text}
        onChange={handleTextChange}
        placeholder="메모를 입력하세요..."
        className="w-full h-[calc(100%-28px)] p-3 bg-transparent resize-none outline-none text-gray-900 placeholder-gray-500 text-sm"
        style={{ fontFamily: 'inherit' }}
      />
    </div>
  );
}
