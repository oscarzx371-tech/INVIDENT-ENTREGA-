export type AnnouncementPriority = "normal" | "interrupt"; 
interface QueuedAnnouncement {
  text: string;
  resolve: () => void;
}

class Announcer {
  private queue: QueuedAnnouncement[] = [];
  private speaking = false;
  private currentAudio: HTMLAudioElement | null = null;

  speak(text: string, priority: AnnouncementPriority = "normal"): Promise<void> {
   

    if (priority === "interrupt") {
      this.stopAll();
    }

    return new Promise((resolve) => {
      this.queue.push({ text, resolve });
      this.processQueue();
    });
  }

  stopAll(): void {
    this.queue = [];

    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }

    this.currentAudio = null;
    this.speaking = false;
  }

  private processQueue() {
    if (this.speaking) return;

    const next = this.queue.shift();
    if (!next) return;

    this.speaking = true;

    const key = next.text.toLowerCase();
  

let sound: string | undefined;

if (key.includes("hola, soy invident")) {
  sound = "/sounds/Bienvenida.mp3";
} else if (key.includes("te escucho")) {
  sound = "/sounds/TeEscucho.mp3";
} else if (key.includes("no te escuché")) {
  sound = "/sounds/Noteescucho.mp3";
} else if (key.includes("calculando la ruta")) {
  sound = "/sounds/Calculando la mejor ruta.mp3";
} else if (key.includes("te desviaste")) {
  sound = "/sounds/Recalculando ruta.mp3";
} else if (key.includes("llegaste a tu destino")) {
  sound = "/sounds/Llegar a tu destino.mp3";
} else if (key.includes("girar a la derecha")) {
  sound = "/sounds/Girar a la derecha.mp3";
} else if (key.includes("girar a la izquierda")) {
  sound = "/sounds/Girar a la izquierda.mp3";
} else if (key.includes("sigue derecho")) {
  sound = "/sounds/Sigue derecho.mp3";
}

    if (!sound) {
      console.warn("No existe audio para:", next.text);

      this.speaking = false;
      next.resolve();
      this.processQueue();
      return;
    }

    const audio = new Audio();

audio.preload = "auto";
audio.src = sound;

this.currentAudio = audio;

const finish = () => {
  this.speaking = false;
  this.currentAudio = null;
  next.resolve();
  this.processQueue();
};

audio.onended = finish;
audio.onerror = finish;

audio.load();

audio.play().catch((err) => {
  console.error(err);
  finish();
});
  }
}

export const announcer = new Announcer();