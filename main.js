let rewriter;

const generateBtn = document.querySelector("#generate");

generateBtn.addEventListener("click", async () => {

    // SELECCIONAR ELEMENTOS DEL DOM
    const text = document.querySelector("#text").value.trim();
    const tone = document.querySelector("#tone").value.trim();
    const length = document.querySelector("#length").value.trim();
    const output = document.querySelector("#output");

    // Validar que ingresaron texto
    if (!text) {
        output.textContent = "⚠️ Por favor, escribe un texto antes de reescribir.";
        return;
    }

    // Mensaje de espera
    output.textContent = "⏳ Comprobando disponibilidad...";

    try {
        // Comprobar si mi navegador es compatible con Writer
        if (!("Rewriter" in self)) {
            output.textContent = "❌ Esta versión de tu navegador no admite el API de Rewriter.";
            return;
        }

        // Comprobar disponibilidad de Writer
        const disponible = await Rewriter.availability();

        if (disponible === "unavailable") {
            output.textContent = "🚧 El API de Rewriter no está disponible en este momento.";
            return;
        }

        // Definir las opciones del prompt
        const options = {
            tone,
            length,
            format: "plain-text",
            sharedContext: "Reescritura de texto a petición del usuario"
        };

        // Crear instancia del modelo Writer
        if (disponible === "available") {
            rewriter = await Rewriter.create(options);
        } else {
            rewriter = await Rewriter.create({
                ...options,
                monitor(m) {
                    m.addEventListener("downloadprogress", e => {
                        output.textContent = `⬇️ Descargando modelo de IA local: ${Math.round(e.loaded * 100)}%`;
                    });
                }
            });
        }
    } catch (err) {
        output.textContent = "❌ Error al inicializar Writer: " + err.message;
        return;
    }

    // Generar el texto
    try {
        output.textContent = "✍️ Generando texto...";
        const result = await rewriter.rewrite(text, {
            context: "Mejora el texto evitando el lenguaje toxico y maleducado, mejorando la comprensión y corrigiendo faltas de ortografia. La respuesta debe estar en español."
        });
        output.textContent = result;
    } catch (err) {
        output.textContent = "❌ Error al generar el texto: " + err.message;
    }

});
