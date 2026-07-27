import Image from "next/image";

interface VoiceButtonProps {
  onPress: () => void;
  disabled?: boolean;
  label: string;
}

export function VoiceButton({
  onPress,
  disabled = false,
  label,
}: VoiceButtonProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      aria-label={label}
      className="flex h-56 w-56 items-center justify-center rounded-full bg-blue-600 shadow-lg transition active:scale-95 active:bg-blue-700"
    >
      <Image
        src="/icons/microfono.png"
        alt="Micrófono"
        width={170}
        height={170}
        className="object-contain"
        priority
      />
    </button>
  );
}