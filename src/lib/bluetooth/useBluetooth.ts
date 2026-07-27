export async function conectarBluetooth() {
  if (!("bluetooth" in navigator)) {
    alert("Este navegador no soporta Web Bluetooth.");
    return;
  }

  try {
    const bluetooth = (navigator as Navigator & {
      bluetooth: {
        requestDevice(options: unknown): Promise<{ name?: string }>;
      };
    }).bluetooth;

    const device = await bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [],
    });

    console.log("Dispositivo seleccionado:", device.name);
    alert(`Conectado a: ${device.name ?? "Sin nombre"}`);
  } catch (error) {
    console.error(error);
    alert("No se pudo conectar.");
  }
}