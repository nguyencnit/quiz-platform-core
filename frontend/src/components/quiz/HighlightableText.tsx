import { useState, useRef } from 'react';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';

interface Highlight {
  id: number;
  startIndex: number;
  endIndex: number;
  color: string;
  text: string;
}

interface HighlightableTextProps {
  text: string;
  questionId: number;
  optionId?: number;
  highlights: Highlight[];
  onHighlightAdded: (highlight: Highlight) => void;
  onHighlightRemoved: (id: number) => void;
}

export default function HighlightableText({ 
    text, 
    questionId, 
    optionId, 
    highlights, 
    onHighlightAdded, 
    onHighlightRemoved 
}: HighlightableTextProps) {
  const { isAdmin } = useAuthStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{ start: number; end: number; rect: DOMRect } | null>(null);

  // Handle text selection
  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setSelection(null);
      return;
    }

    const range = sel.getRangeAt(0);
    const container = containerRef.current;

    if (!container || !container.contains(range.commonAncestorContainer)) {
      setSelection(null);
      return;
    }

    const selectedText = sel.toString();
    const start = getCharacterOffsetWithin(range, container);
    const end = start + selectedText.length;

    if (start !== -1) {
        const rect = range.getBoundingClientRect();
        setSelection({ start, end, rect });
    }
  };

  const getCharacterOffsetWithin = (range: Range, node: Node) => {
    const treeWalker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    let currentOffset = 0;
    
    while (treeWalker.nextNode()) {
        const currentNode = treeWalker.currentNode;
        if (currentNode === range.startContainer) {
            return currentOffset + range.startOffset;
        }
        currentOffset += currentNode.textContent?.length || 0;
    }
    return -1;
  };

  const saveHighlight = async (color: string = 'yellow') => {
      if (!selection) return;

      try {
          const payload = {
              questionId,
              optionId,
              startIndex: selection.start,
              endIndex: selection.end,
              text: text.substring(selection.start, selection.end),
              color,
              isGlobal: isAdmin
          };

          const res = await api.post('/highlights', payload);
          onHighlightAdded(res.data);
          setSelection(null);
          window.getSelection()?.removeAllRanges();
      } catch (error) {
          console.error('Failed to save highlight', error);
      }
  };

  const removeHighlight = async (id: number) => {
      try {
          await api.delete(`/highlights/${id}`);
          onHighlightRemoved(id);
      } catch (error) {
          console.error('Failed to remove highlight', error);
      }
  };

  // Render text with highlights
  const renderContent = () => {
      if (!highlights || highlights.length === 0) return text;

      const sortedHighlights = [...highlights].sort((a, b) => a.startIndex - b.startIndex);
      
      const segments = [];
      let lastIndex = 0;

      sortedHighlights.forEach(h => {
          if (h.startIndex < lastIndex) return;

          if (h.startIndex > lastIndex) {
              segments.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex, h.startIndex)}</span>);
          }

          segments.push(
              <mark 
                key={`hl-${h.id}`} 
                style={{ backgroundColor: h.color, cursor: 'pointer' }}
                onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Remove highlight?')) removeHighlight(h.id);
                }}
                title="Click to remove"
              >
                  {text.substring(h.startIndex, h.endIndex)}
              </mark>
          );

          lastIndex = h.endIndex;
      });

      if (lastIndex < text.length) {
          segments.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex)}</span>);
      }

      return segments;
  };

  return (
    <div className="relative" ref={containerRef} onMouseUp={handleMouseUp}>
      <div className="whitespace-pre-wrap">{renderContent()}</div>
      
      {selection && (
          <div 
            className="absolute z-50 bg-white shadow-lg rounded-md p-1 flex gap-1 border border-gray-200"
            style={{ 
                top: selection.rect.top + window.scrollY - 40,
                left: selection.rect.left + window.scrollX
            }}
          >
              <button onClick={() => saveHighlight('yellow')} className="w-6 h-6 bg-yellow-300 rounded-full hover:ring-2 ring-gray-300"></button>
              <button onClick={() => saveHighlight('green')} className="w-6 h-6 bg-green-300 rounded-full hover:ring-2 ring-gray-300"></button>
              <button onClick={() => saveHighlight('pink')} className="w-6 h-6 bg-pink-300 rounded-full hover:ring-2 ring-gray-300"></button>
              {isAdmin && <span className="text-xs self-center ml-1 text-gray-500">Global</span>}
          </div>
      )}
    </div>
  );
}