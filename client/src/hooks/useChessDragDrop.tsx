import { useState, useCallback, useRef } from 'react';
import { useChessStore } from '@/lib/stores/useChessStore';
import { chessService } from '@/services/chessService';
import { toast } from 'sonner';
import type { Square, DraggedPiece } from '@/types/chess';

export const useChessDragDrop = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartPos = useRef({ x: 0, y: 0 });
  
  const {
    draggedPiece,
    setDraggedPiece,
    makeMove,
    clearSelection,
    settings
  } = useChessStore();

  const handleDragStart = useCallback((square: Square, event: React.MouseEvent | React.TouchEvent) => {
    const piece = chessService.getPiece(square);
    
    if (!piece || piece.color !== chessService.getStatus().turn) {
      return false;
    }

    // Get the starting position
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    
    dragStartPos.current = { x: clientX, y: clientY };
    
    const draggedPieceData: DraggedPiece = {
      piece: {
        ...piece,
        square
      },
      sourceSquare: square
    };
    
    setDraggedPiece(draggedPieceData);
    setIsDragging(true);
    setDragOffset({ x: clientX, y: clientY }); // Initialize with current mouse position
    clearSelection();
    
    // Prevent default for mouse events only to avoid blocking touch taps
    if (!('touches' in event)) {
      event.preventDefault();
    }
    
    return true;
  }, [setDraggedPiece, clearSelection]);

  const handleDragMove = useCallback((event: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !draggedPiece) return;

    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
    
    // Use absolute coordinates for fixed positioning
    const newOffset = {
      x: clientX,
      y: clientY
    };
    
    setDragOffset(newOffset);
    event.preventDefault();
  }, [isDragging, draggedPiece]);

  const handleDragEnd = useCallback((targetSquare?: Square, event?: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !draggedPiece) return;

    let finalTargetSquare = targetSquare;
    
    // If no target square provided, try to detect it from mouse position
    if (!finalTargetSquare && event) {
      const clientX = 'touches' in event ? event.changedTouches[0].clientX : event.clientX;
      const clientY = 'touches' in event ? event.changedTouches[0].clientY : event.clientY;
      
      const element = document.elementFromPoint(clientX, clientY);
      const squareElement = element?.closest('[data-square]');
      
      if (squareElement) {
        finalTargetSquare = squareElement.getAttribute('data-square') as Square;
      }
    }

    // Attempt the move
    if (finalTargetSquare && finalTargetSquare !== draggedPiece.sourceSquare) {
      const moveSuccessful = makeMove(draggedPiece.sourceSquare, finalTargetSquare);
      
      if (!moveSuccessful) {
        // Show error feedback
        toast.error('Invalid move! Please try again.');
      }
    }

    // Clean up drag state
    setDraggedPiece(null);
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
    
    if (event) {
      event.preventDefault();
    }
  }, [isDragging, draggedPiece, makeMove, setDraggedPiece]);

  const handleDragCancel = useCallback(() => {
    setDraggedPiece(null);
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  }, [setDraggedPiece]);

  return {
    isDragging,
    dragOffset,
    draggedPiece,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleDragCancel
  };
};
