interface MnemonicGridProps {
  words: string[];
  /** If true, renders input boxes for the user to type words */
  editable?: boolean;
  onChange?: (words: string[]) => void;
}

export function MnemonicGrid({ words, editable = false, onChange }: MnemonicGridProps) {
  function handleChange(index: number, value: string) {
    if (!onChange) return;
    const next = [...words];
    next[index] = value.trim();
    onChange(next);
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-2 py-1.5">
          <span className="w-5 text-right text-xs text-gray-400">{i + 1}.</span>
          {editable ? (
            <input
              type="text"
              value={words[i] ?? ""}
              onChange={(e) => handleChange(i, e.target.value)}
              className="w-full bg-transparent text-sm outline-none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
          ) : (
            <span className="text-sm font-medium text-gray-800">{words[i] ?? ""}</span>
          )}
        </div>
      ))}
    </div>
  );
}
