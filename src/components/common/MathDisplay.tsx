import React, { useMemo } from 'react';
import katex from 'katex';

interface MathDisplayProps {
  math: string;
  className?: string;
  displayMode?: boolean;
}

export const MathDisplay: React.FC<MathDisplayProps> = ({
  math,
  className = '',
  displayMode = true,
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        throwOnError: false,
        displayMode,
      });
    } catch (e) {
      return math;
    }
  }, [math, displayMode]);

  return (
    <span
      className={`inline-block select-none ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
