// Een klokje op een andere rekenkern: dat loopt ook door als het tabblad op de achtergrond staat. Zie even.js.
onmessage = e => { const [id, ms] = e.data; setTimeout(() => postMessage(id), ms); };
