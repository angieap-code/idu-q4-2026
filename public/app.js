// app.js — Dictado por voz, notas y copiado al portapapeles

const btnIniciar = document.getElementById("btn-iniciar");
const btnDetener = document.getElementById("btn-detener");
const btnLimpiar = document.getElementById("btn-limpiar");
const btnCopiar = document.getElementById("btn-copiar");
const textareaNotas = document.getElementById("notas-transcripcion");
const textoIntermedio = document.getElementById("texto-intermedio");
const estadoMicrofono = document.getElementById("estado-microfono");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let dictando = false;

function actualizarEstado(texto, claseActiva) {
  estadoMicrofono.textContent = texto;
  estadoMicrofono.className =
    "video-notes__status text-xs font-semibold px-3 py-1 rounded-pildora shrink-0 " +
    claseActiva;
}

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "es-HN"; // Español (Honduras)
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onstart = () => {
    dictando = true;
    btnIniciar.disabled = true;
    btnDetener.disabled = false;
    actualizarEstado(
      "Escuchando...",
      "bg-bosque-100 text-bosque-800 border border-bosque-600/30"
    );
  };

  recognition.onresult = (event) => {
    let intermedio = "";
    let finalTexto = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcripcion = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTexto += transcripcion.trim() + " ";
      } else {
        intermedio += transcripcion;
      }
    }

    if (finalTexto) {
      const actual = textareaNotas.value;
      const separador =
        actual.length > 0 && !actual.endsWith(" ") && !actual.endsWith("\n")
          ? " "
          : "";
      textareaNotas.value = actual + separador + finalTexto;
      textareaNotas.scrollTop = textareaNotas.scrollHeight;
    }

    textoIntermedio.textContent = intermedio ? `Escuchando: "${intermedio}"` : "";
  };

  recognition.onerror = (event) => {
    console.error("Error en reconocimiento de voz:", event.error);
    textoIntermedio.textContent = `Aviso: ${event.error}`;
    dictando = false;
    btnIniciar.disabled = false;
    btnDetener.disabled = true;
    actualizarEstado(
      "Error",
      "bg-terracota-100 text-terracota-700 border border-terracota-400/40"
    );
  };

  recognition.onend = () => {
    dictando = false;
    btnIniciar.disabled = false;
    btnDetener.disabled = true;
    textoIntermedio.textContent = "";
    if (estadoMicrofono.textContent !== "Error") {
      actualizarEstado(
        "Inactivo",
        "bg-noche-100 text-noche-700 border border-noche-200"
      );
    }
  };

  btnIniciar.addEventListener("click", () => {
    if (!dictando) {
      recognition.start();
    }
  });

  btnDetener.addEventListener("click", () => {
    if (dictando) {
      recognition.stop();
    }
  });
} else {
  btnIniciar.disabled = true;
  btnDetener.disabled = true;
  actualizarEstado(
    "No soportado",
    "bg-terracota-100 text-terracota-700 border border-terracota-400/40"
  );
  textoIntermedio.textContent =
    "Tu navegador no soporta dictado por voz; puedes escribir o pegar tus notas manualmente.";
}

btnLimpiar.addEventListener("click", () => {
  textareaNotas.value = "";
  textoIntermedio.textContent = "";
  textareaNotas.focus();
});

btnCopiar.addEventListener("click", async () => {
  if (!textareaNotas.value.trim()) {
    textoIntermedio.textContent = "No hay notas para copiar todavía.";
    return;
  }

  try {
    await navigator.clipboard.writeText(textareaNotas.value);
    const textoOriginal = btnCopiar.textContent;
    btnCopiar.textContent = "¡Notas copiadas!";
    setTimeout(() => {
      btnCopiar.textContent = textoOriginal;
    }, 1800);
  } catch (err) {
    textareaNotas.select();
    document.execCommand("copy");
    textoIntermedio.textContent = "Notas seleccionadas para copiar.";
  }
});