import { GPUCanvasContext, HTMLCanvasElement } from "../canvas";
import { defineGlobal } from "../common";

export function declareCanvasGlobals() {
  defineGlobal("HTMLCanvasElement", HTMLCanvasElement);
  defineGlobal("GPUCanvasContext", GPUCanvasContext);
}
