import { declareWebgpuGlobals } from "./webgpu";
import { declareCanvasGlobals } from "./canvas";

export function declareGlobals() {
  declareWebgpuGlobals();
  declareCanvasGlobals();
}
