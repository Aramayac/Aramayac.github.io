// Fil de travail séparé : le modèle WebLLM tourne ici pour ne pas figer l'interface.
import {WebWorkerMLCEngineHandler} from '../vendor/web-llm/index.js';
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = msg => handler.onmessage(msg);
