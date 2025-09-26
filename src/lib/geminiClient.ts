/**
 * Llama a la API de Google Gemini para descomponer una tarea en micro-desafíos.
 * @param {string} taskTitle - El título de la tarea principal de Classroom.
 * @param {string} taskDescription - La descripción de la tarea.
 * @returns {Promise<Array<{titulo: string, xp: number}>>} - Una promesa que resuelve a un array de objetos de micro-desafío.
 */
export async function generateMicroChallenges(taskTitle: string, taskDescription: string): Promise<Array<{ titulo: string; xp: number }>> {
  // IMPORTANT: For a production environment, this API key should be loaded from a secure environment variable, not hardcoded.
  const apiKey = "AIzaSyBFAtsW_38Up-0UFVP0vK7PZ6fUyjKMUFM";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

  const prompt = `
    Tu rol es ser un asistente pedagógico para la ONG Semillero Digital.
    Descompón la siguiente tarea principal en 5 micro-desafíos diarios, concisos y accionables para un alumno.
    El objetivo es evitar la procrastinación. Asigna 20 XP a cada desafío.
    Responde únicamente con un objeto JSON válido que sea un array de objetos, donde cada objeto tenga las claves "titulo" y "xp". No incluyas "```json" ni nada más.

    Tarea Principal: "${taskTitle}"
    Descripción: "${taskDescription}"

    Ejemplo de respuesta:
    [
      {"titulo": "Investigar 3 ONGs similares y escribir 1 párrafo sobre cada una.", "xp": 20},
      {"titulo": "Definir el público objetivo de la ONG en 5 puntos clave.", "xp": 20}
    ]
  `;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Error en la API de Gemini: ${response.statusText}`);
    }

    const result = await response.json();
    const jsonString = result.candidates[0].content.parts[0].text;

    // Limpiar la respuesta por si Gemini devuelve markdown
    const cleanedJsonString = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();

    return JSON.parse(cleanedJsonString);
  } catch (error) {
    console.error("No se pudieron generar los desafíos:", error);
    // Devolver un array vacío o de error en caso de fallo
    return [{ titulo: "Error al generar desafíos. Intenta de nuevo.", xp: 0 }];
  }
}
