interface VoiceButtonProps {
  onPress: () => void;
  disabled?: boolean;
  label: string;
}

export function VoiceButton({ onPress, disabled = false, label }: VoiceButtonProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      aria-label={label}
      className="flex h-56 w-56 items-center justify-center rounded-full bg-blue-600 text-7xl shadow-lg transition active:scale-95 active:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
    >
      <span aria-hidden="true">🎙️</span>
    </button>
  );
}
