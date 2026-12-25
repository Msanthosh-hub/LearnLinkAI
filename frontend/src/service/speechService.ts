const API_URL = "http://127.0.0.1:8000";

export async function generateSpeech(
  text: string,
  voice: string = "hi-IN-SwaraNeural"
): Promise<string> {
  const response = await fetch(`${API_URL}/speak`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      voice,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to generate speech");
  }

  const audioBlob = await response.blob();

  return URL.createObjectURL(audioBlob);
}