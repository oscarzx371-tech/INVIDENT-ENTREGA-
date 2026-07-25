// Cola central de síntesis de voz (TTS). Todo mensaje hablado por la app
// pasa por acá para evitar que dos `speak()` se pisen entre sí. Los mensajes
// "interrupt" (ej. una alerta) cancelan lo que se esté diciendo y pasan
// adelante en la cola; esto deja la puerta abierta a un futuro
// ObstacleAlertService (bastón inteligente) sin tocar el resto de la app.

export type AnnouncementPriority = "normal" | "interrupt";

interface QueuedAnnouncement {
  text: string;
  resolve: () => void;
}

const LOCALE = "es-ES";

class Announcer {
  private queue: QueuedAnnouncement[] = [];
  private speaking = false;

  private isSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  private pickVoice(): SpeechSynthesisVoice | undefined {
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith("es")) ?? undefined
    );
  }

  speak(text: string, priority: AnnouncementPriority = "normal"): Promise<void> {
    if (!this.isSupported()) {
      return Promise.resolve();
    }

    if (priority === "interrupt") {
      this.queue = [];
      window.speechSynthesis.cancel();
      this.speaking = false;
    }

    return new Promise((resolve) => {
      this.queue.push({ text, resolve });
      this.processQueue();
    });
  }

  /** Cancela todo lo pendiente y lo que se esté hablando ahora mismo. */
  stopAll(): void {
    this.queue = [];
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
    this.speaking = false;
  }

  private processQueue(): void {
    if (this.speaking) return;
    const next = this.queue.shift();
    if (!next) return;

    this.speaking = true;
    const utterance = new SpeechSynthesisUtterance(next.text);
    utterance.lang = LOCALE;
    const voice = this.pickVoice();
    if (voice) utterance.voice = voice;

    const finish = () => {
      this.speaking = false;
      next.resolve();
      this.processQueue();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    window.speechSynthesis.speak(utterance);
  }
}

// Singleton: una sola cola para toda la app.
export const announcer = new Announcer();
