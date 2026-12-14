import React, { useEffect, useRef } from 'react';

interface InputBoxProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  feedbackState: 'neutral' | 'correct' | 'incorrect' | 'timeout';
  disabled?: boolean;
  placeholder?: string;
  autoFocusKey?: string | number; // Key that triggers refocus when changed
}

export const InputBox: React.FC<InputBoxProps> = ({
  value,
  onChange,
  onSubmit,
  feedbackState,
  disabled = false,
  placeholder = '',
  autoFocusKey,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus immediately on mount, key change, or when re-enabled (e.g. after pause resume)
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocusKey, disabled]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    }
  };

  let borderClass = 'border-border-subtle focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20';
  if (feedbackState === 'correct') {
    borderClass = 'border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-950/20 text-emerald-300';
  } else if (feedbackState === 'incorrect') {
    borderClass = 'border-rose-500 ring-2 ring-rose-500/30 bg-rose-950/20 text-rose-300';
  } else if (feedbackState === 'timeout') {
    borderClass = 'border-amber-500 ring-2 ring-amber-500/30 bg-amber-950/20 text-amber-300';
  }

  return (
    <div className="relative w-full max-w-sm mx-auto">
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        className={`w-full px-5 py-4 text-center text-3xl sm:text-4xl font-mono tracking-wider font-semibold bg-bg-surface text-slate-100 rounded-xl border outline-none transition-all duration-150 placeholder:text-slate-600 placeholder:text-lg placeholder:font-normal ${borderClass}`}
      />
    </div>
  );
};
