import * as gfx from 'wasi:webgpu/webgpu@0.3.0-rc.2';
import { EventTarget, inner, key, privateConstructorCalled, Todo, Unimplemented, Unreachable } from './common';

// What componentize-qjs and componentize-js throw when a WIT function returns an error.
type ComponentError<T> = Error & { payload: T };

// flags converters: the web API uses numeric bitflags, wasi uses flag records.
function convertBufferUsageWebToWasi(usage: number): gfx.GpuBufferUsage {
    return {
        mapRead: !!(usage & GPUBufferUsage.MAP_READ),
        mapWrite: !!(usage & GPUBufferUsage.MAP_WRITE),
        copySrc: !!(usage & GPUBufferUsage.COPY_SRC),
        copyDst: !!(usage & GPUBufferUsage.COPY_DST),
        index: !!(usage & GPUBufferUsage.INDEX),
        vertex: !!(usage & GPUBufferUsage.VERTEX),
        uniform: !!(usage & GPUBufferUsage.UNIFORM),
        storage: !!(usage & GPUBufferUsage.STORAGE),
        indirect: !!(usage & GPUBufferUsage.INDIRECT),
        queryResolve: !!(usage & GPUBufferUsage.QUERY_RESOLVE),
    };
}
function convertBufferUsageWasiToWeb(usage: gfx.GpuBufferUsage): number {
    let n = 0;
    if (usage.mapRead) n |= GPUBufferUsage.MAP_READ;
    if (usage.mapWrite) n |= GPUBufferUsage.MAP_WRITE;
    if (usage.copySrc) n |= GPUBufferUsage.COPY_SRC;
    if (usage.copyDst) n |= GPUBufferUsage.COPY_DST;
    if (usage.index) n |= GPUBufferUsage.INDEX;
    if (usage.vertex) n |= GPUBufferUsage.VERTEX;
    if (usage.uniform) n |= GPUBufferUsage.UNIFORM;
    if (usage.storage) n |= GPUBufferUsage.STORAGE;
    if (usage.indirect) n |= GPUBufferUsage.INDIRECT;
    if (usage.queryResolve) n |= GPUBufferUsage.QUERY_RESOLVE;
    return n;
}
export function convertTextureUsageWebToWasi(usage: number): gfx.GpuTextureUsage {
    return {
        copySrc: !!(usage & GPUTextureUsage.COPY_SRC),
        copyDst: !!(usage & GPUTextureUsage.COPY_DST),
        textureBinding: !!(usage & GPUTextureUsage.TEXTURE_BINDING),
        storageBinding: !!(usage & GPUTextureUsage.STORAGE_BINDING),
        renderAttachment: !!(usage & GPUTextureUsage.RENDER_ATTACHMENT),
        transientAttachment: !!(usage & GPUTextureUsage.TRANSIENT_ATTACHMENT),
    };
}
function convertTextureUsageWasiToWeb(usage: gfx.GpuTextureUsage): number {
    let n = 0;
    if (usage.copySrc) n |= GPUTextureUsage.COPY_SRC;
    if (usage.copyDst) n |= GPUTextureUsage.COPY_DST;
    if (usage.textureBinding) n |= GPUTextureUsage.TEXTURE_BINDING;
    if (usage.storageBinding) n |= GPUTextureUsage.STORAGE_BINDING;
    if (usage.renderAttachment) n |= GPUTextureUsage.RENDER_ATTACHMENT;
    if (usage.transientAttachment) n |= GPUTextureUsage.TRANSIENT_ATTACHMENT;
    return n;
}
function convertShaderStageWebToWasi(visibility: number): gfx.GpuShaderStage {
    return {
        vertex: !!(visibility & GPUShaderStage.VERTEX),
        fragment: !!(visibility & GPUShaderStage.FRAGMENT),
        compute: !!(visibility & GPUShaderStage.COMPUTE),
    };
}
function convertColorWriteWebToWasi(mask: number): gfx.GpuColorWrite {
    return {
        red: !!(mask & GPUColorWrite.RED),
        green: !!(mask & GPUColorWrite.GREEN),
        blue: !!(mask & GPUColorWrite.BLUE),
        alpha: !!(mask & GPUColorWrite.ALPHA),
        all: (mask & GPUColorWrite.ALL) === GPUColorWrite.ALL,
    };
}
function convertMapModeWebToWasi(mode: number): gfx.GpuMapMode {
    return {
        read: !!(mode & GPUMapMode.READ),
        write: !!(mode & GPUMapMode.WRITE),
    };
}

// converters

// don't use raw `Number(x)`/`BigInt(x)` because they accept non-numeric values
function numToBigInt(n: number): bigint {
    return BigInt(n);
}
function bigIntToNum(n: bigint): number {
    return Number(n);
}
function numToBigIntOptional(n: number | undefined): bigint | undefined {
    if (n === undefined) return undefined;
    return numToBigInt(n);
}
function bigIntToNumOptional(n: bigint | undefined): number | undefined {
    if (n === undefined) return undefined;
    return bigIntToNum(n);
}

function convertFeatureNameWebToWasi(name: GPUFeatureName): gfx.GpuFeatureName | undefined {
    if (name === "texture-compression-bc-sliced-3d")
        return "texture-compression-bc-sliced3d";
    if (name === "texture-compression-astc-sliced-3d")
        return "texture-compression-astc-sliced3d";
    if (name === "subgroup-size-control" || name === "texture-compression-unaligned" || name === "atomic-vec2u-min-max")
        // TODO: enable once in wasi:webgpu
        return undefined;
    return name;
}

export function convertTextureFormatWebToWasi(name: GPUTextureFormat): gfx.GpuTextureFormat {
    switch (name) {
        case "astc-4x4-unorm":
            return "astc4x4-unorm";
        case "astc-4x4-unorm-srgb":
            return "astc4x4-unorm-srgb";
        case "astc-5x4-unorm":
            return "astc5x4-unorm";
        case "astc-5x4-unorm-srgb":
            return "astc5x4-unorm-srgb";
        case "astc-5x5-unorm":
            return "astc5x5-unorm";
        case "astc-5x5-unorm-srgb":
            return "astc5x5-unorm-srgb";
        case "astc-6x5-unorm":
            return "astc6x5-unorm";
        case "astc-6x5-unorm-srgb":
            return "astc6x5-unorm-srgb";
        case "astc-6x6-unorm":
            return "astc6x6-unorm";
        case "astc-6x6-unorm-srgb":
            return "astc6x6-unorm-srgb";
        case "astc-8x5-unorm":
            return "astc8x5-unorm";
        case "astc-8x5-unorm-srgb":
            return "astc8x5-unorm-srgb";
        case "astc-8x6-unorm":
            return "astc8x6-unorm";
        case "astc-8x6-unorm-srgb":
            return "astc8x6-unorm-srgb";
        case "astc-8x8-unorm":
            return "astc8x8-unorm";
        case "astc-8x8-unorm-srgb":
            return "astc8x8-unorm-srgb";
        case "astc-10x5-unorm":
            return "astc10x5-unorm";
        case "astc-10x5-unorm-srgb":
            return "astc10x5-unorm-srgb";
        case "astc-10x6-unorm":
            return "astc10x6-unorm";
        case "astc-10x6-unorm-srgb":
            return "astc10x6-unorm-srgb";
        case "astc-10x8-unorm":
            return "astc10x8-unorm";
        case "astc-10x8-unorm-srgb":
            return "astc10x8-unorm-srgb";
        case "astc-10x10-unorm":
            return "astc10x10-unorm";
        case "astc-10x10-unorm-srgb":
            return "astc10x10-unorm-srgb";
        case "astc-12x10-unorm":
            return "astc12x10-unorm";
        case "astc-12x10-unorm-srgb":
            return "astc12x10-unorm-srgb";
        case "astc-12x12-unorm":
            return "astc12x12-unorm";
        case "astc-12x12-unorm-srgb":
            return "astc12x12-unorm-srgb";
        default:
            return name;
    }
}

function convertTextureFormatWasiToWeb(name: gfx.GpuTextureFormat): GPUTextureFormat {
    switch (name) {
        case "astc4x4-unorm":
            return "astc-4x4-unorm"
        case "astc4x4-unorm-srgb":
            return "astc-4x4-unorm-srgb"
        case "astc5x4-unorm":
            return "astc-5x4-unorm"
        case "astc5x4-unorm-srgb":
            return "astc-5x4-unorm-srgb"
        case "astc5x5-unorm":
            return "astc-5x5-unorm"
        case "astc5x5-unorm-srgb":
            return "astc-5x5-unorm-srgb"
        case "astc6x5-unorm":
            return "astc-6x5-unorm"
        case "astc6x5-unorm-srgb":
            return "astc-6x5-unorm-srgb"
        case "astc6x6-unorm":
            return "astc-6x6-unorm"
        case "astc6x6-unorm-srgb":
            return "astc-6x6-unorm-srgb"
        case "astc8x5-unorm":
            return "astc-8x5-unorm"
        case "astc8x5-unorm-srgb":
            return "astc-8x5-unorm-srgb"
        case "astc8x6-unorm":
            return "astc-8x6-unorm"
        case "astc8x6-unorm-srgb":
            return "astc-8x6-unorm-srgb"
        case "astc8x8-unorm":
            return "astc-8x8-unorm"
        case "astc8x8-unorm-srgb":
            return "astc-8x8-unorm-srgb"
        case "astc10x5-unorm":
            return "astc-10x5-unorm"
        case "astc10x5-unorm-srgb":
            return "astc-10x5-unorm-srgb"
        case "astc10x6-unorm":
            return "astc-10x6-unorm"
        case "astc10x6-unorm-srgb":
            return "astc-10x6-unorm-srgb"
        case "astc10x8-unorm":
            return "astc-10x8-unorm"
        case "astc10x8-unorm-srgb":
            return "astc-10x8-unorm-srgb"
        case "astc10x10-unorm":
            return "astc-10x10-unorm"
        case "astc10x10-unorm-srgb":
            return "astc-10x10-unorm-srgb"
        case "astc12x10-unorm":
            return "astc-12x10-unorm"
        case "astc12x10-unorm-srgb":
            return "astc-12x10-unorm-srgb"
        case "astc12x12-unorm":
            return "astc-12x12-unorm";
        case "astc12x12-unorm-srgb":
            return "astc-12x12-unorm-srgb";
        default:
            return name;
    }
}

function convertVertexFormatWebToWasi(name: GPUVertexFormat): gfx.GpuVertexFormat {
    switch (name) {
        case "unorm10-10-10-2":
            return "unorm1010102"
        case "snorm10-10-10-2":
            throw new Todo;
        default:
            return name;
    }
}

function convertVertexFormatWasiToWeb(name: gfx.GpuVertexFormat): GPUVertexFormat {
    switch (name) {
        case "unorm1010102":
            return "unorm10-10-10-2";
        default:
            return name;
    }
}

function convertTextureDimensionWebToWasi(name: GPUTextureDimension): gfx.GpuTextureDimension {
    name = name.toLowerCase() as GPUTextureDimension;
    switch (name) {
        case "1d":
            return "d1";
        case "2d":
            return "d2";
        case "3d":
            return "d3";
    }
}

function convertTextureDimensionWasiToWeb(name: gfx.GpuTextureDimension): GPUTextureDimension {
    switch (name) {
        case "d1":
            return "1d";
        case "d2":
            return "2d";
        case "d3":
            return "3d";
    }
}

function convertTextureViewDimensionWebToWasi(name: GPUTextureViewDimension): gfx.GpuTextureViewDimension {
    name = name.toLowerCase() as GPUTextureViewDimension;
    switch (name) {
        case "1d":
            return "d1";
        case "2d":
            return "d2";
        case "3d":
            return "d3";
        case "2d-array":
            return "d2-array";
        default:
            return name;
    }
}

function convertTextureViewDimensionWasiToWeb(name: gfx.GpuTextureViewDimension): GPUTextureViewDimension {
    switch (name) {
        case "d1":
            return "1d";
        case "d2":
            return "2d";
        case "d3":
            return "3d";
        case "d2-array":
            return "2d-array";
        default:
            return name;
    }
}

function convertConstantsWebToWasi(constants: Record<string, GPUPipelineConstantValue> | undefined): gfx.RecordGpuPipelineConstantValue | undefined {
    if (constants === undefined)
        return undefined;
    const record = new gfx.RecordGpuPipelineConstantValue();
    for (const [key, value] of Object.entries(constants)) {
        record.add(key, value);
    }
    return record;
}

function convertGpuLayoutWebToWasi(layout: GPUAutoLayoutMode | globalThis.GPUPipelineLayout): gfx.GpuLayoutMode {
    if (layout instanceof GPUPipelineLayout) {
        return {
            tag: 'specific',
            val: layout[inner],
        }
    } else if (layout === 'auto') {
        return {
            tag: 'auto',
        }
    } else {
        throw new Unreachable;
    }
}

function convertGpuLayoutWasiToWeb(layout: gfx.GpuLayoutMode): GPUPipelineLayout | GPUAutoLayoutMode {
    throw new Todo;
}

function convertColorWebToWasi(color: GPUColor): gfx.GpuColor {
    if (Symbol.iterator in color) {
        const iter = color[Symbol.iterator]();
        const r = iter.next().value;
        const g = iter.next().value;
        const b = iter.next().value;
        const a = iter.next().value;
        if (r === undefined || g === undefined || b === undefined || a === undefined || !iter.next().done)
            // https://www.w3.org/TR/webgpu/#abstract-opdef-validate-gpucolor-shape
            // > Throw a TypeError if color is a sequence and color.size ≠ 4.
            throw new TypeError("color must have exactly 4 items");
        return {
            r, g, b, a,
        }
    } else {
        return color;
    }
}

function convertExtent3DWebToWasi(extent: GPUExtent3D): gfx.GpuExtent3D {
    // https://www.w3.org/TR/webgpu/#gpuextent3d-width
    if (Symbol.iterator in extent) {
        const iter = extent[Symbol.iterator]();
        const width = iter.next().value;
        const height = iter.next().value;
        const depthOrArrayLayers = iter.next().value;
        if (width === undefined || !iter.next().done)
            throw new TypeError("extent must have 1-3 items");
        return {
            width,
            height,
            depthOrArrayLayers,
        }
    } else {
        return extent;
    }
}

function convertOrigin3DWebToWasi(origin: GPUOrigin3D): gfx.GpuOrigin3D {
    // Missing sequence items default to 0: https://www.w3.org/TR/webgpu/#gpuorigin3d-x
    if (Symbol.iterator in origin) {
        const iter = origin[Symbol.iterator]();
        const x = iter.next().value ?? 0;
        const y = iter.next().value ?? 0;
        const z = iter.next().value ?? 0;
        if (!iter.next().done)
            throw new TypeError("origin must have at most 3 items");
        return {
            x,
            y,
            z,
        };
    } else {
        return origin;
    }
}

function convertGpuTextureViewWebToWasi(view: globalThis.GPUTexture | globalThis.GPUTextureView): gfx.GpuTextureView {
    if (view instanceof GPUTexture)
        return view.createView()[inner];
    return (view as GPUTextureView)[inner];
}

function convertGpuBindingResourceWebToWasi(resource: GPUBindingResource): gfx.GpuBindingResource {
    if (resource instanceof GPUSampler) {
        return {
            tag: 'gpu-sampler',
            val: resource[inner],
        };
    } else if (resource instanceof GPUTextureView || resource instanceof GPUTexture) {
        return {
            tag: 'gpu-texture-view',
            val: convertGpuTextureViewWebToWasi(resource),
        };
    } else if (resource instanceof GPUBuffer) {
        return {
            tag: 'gpu-buffer-binding',
            val: {
                buffer: resource[inner],
            }
        };
    } else if ('buffer' in resource && resource.buffer instanceof GPUBuffer) {
        let offsetBitInt: bigint | undefined;
        if (typeof resource.offset === "number")
            offsetBitInt = numToBigInt(resource.offset);
        let sizeBitInt: bigint | undefined;
        if (typeof resource.size === "number")
            sizeBitInt = numToBigInt(resource.size);
        return {
            tag: 'gpu-buffer-binding',
            val: {
                ...resource,
                size: sizeBitInt,
                offset: offsetBitInt,
                buffer: resource.buffer[inner],
            }
        };
    } else {
        throw new Unreachable;
    }
}

function convertGpuErrorWasiToWeb(err: gfx.GpuError): GPUError {
    const message = err.message();
    const kind = err.kind();
    switch (kind.tag) {
        case "validation-error":
            return new GPUValidationError(message);
        case "out-of-memory-error":
            return new GPUOutOfMemoryError(message);
        case "internal-error":
            return new GPUInternalError(message);
        default:
            kind satisfies never;
            throw new Unreachable();
    }
}

function convertRequestDeviceErrorWasiToWeb(err: gfx.RequestDeviceError): TypeError | DOMException {
    const kind = err.kind;
    switch (kind.tag) {
        case "type-error":
            return new TypeError(err.message);
        case "operation-error":
            return new DOMException(err.message, "OperationError");
        default:
            kind satisfies never;
            throw new Unreachable;
    }
}

function convertGetMappedRangeErrorWasiToWeb(err: gfx.GetMappedRangeError): DOMException | RangeError | TypeError {
    const kind = err.kind;
    switch (kind.tag) {
        case "operation-error":
            return new DOMException(err.message, "OperationError");
        case "range-error":
            return new RangeError(err.message);
        case "type-error":
            return new TypeError(err.message);
        default:
            kind satisfies never;
            throw new Unreachable;
    }
}

function convertCreatePipelineErrorWasiToWeb(err: gfx.CreatePipelineError): GPUPipelineError {
    const kind = err.kind;
    switch (kind.tag) {
        case "gpu-pipeline-error":
            return new GPUPipelineError(err.message, { reason: kind.val });
        default:
            kind.tag satisfies never;
            throw new Unreachable;
    }
}

function convertComputePipelineDescriptorWebToWasi(descriptor: GPUComputePipelineDescriptor): gfx.GpuComputePipelineDescriptor {
    return {
        ...descriptor,
        layout: convertGpuLayoutWebToWasi(descriptor.layout),
        compute: {
            ...descriptor.compute,
            module: (descriptor.compute.module as GPUShaderModule)[inner],
            constants: convertConstantsWebToWasi(descriptor.compute.constants),
        },
    };
}

function convertRenderPipelineDescriptorWebToWasi(descriptor: GPURenderPipelineDescriptor): gfx.GpuRenderPipelineDescriptor {
    let buffers: (gfx.GpuVertexBufferLayout | undefined)[] | undefined = undefined;
    if (descriptor.vertex.buffers) {
        buffers = Array.from(descriptor.vertex.buffers).map(vbl => {
            if (vbl) {
                return {
                    ...vbl,
                    arrayStride: numToBigInt(vbl.arrayStride),
                    attributes: Array.from(vbl.attributes).map(attribute => {
                        return {
                            ...attribute,
                            offset: numToBigInt(attribute.offset),
                            format: convertVertexFormatWebToWasi(attribute.format),
                        }
                    }),
                }
            } else {
                return undefined;
            }
        });
    }
    const vertex: gfx.GpuVertexState = {
        ...descriptor.vertex,
        constants: convertConstantsWebToWasi(descriptor.vertex.constants),
        module: (descriptor.vertex.module as GPUShaderModule)[inner],
        buffers,
    };
    let depthStencil: gfx.GpuDepthStencilState | undefined;
    if (descriptor.depthStencil) {
        depthStencil = {
            ...descriptor.depthStencil,
            format: convertTextureFormatWebToWasi(descriptor.depthStencil.format),
        }
    }
    let fragment: gfx.GpuFragmentState | undefined;
    if (descriptor.fragment) {
        fragment = {
            ...descriptor.fragment,
            constants: convertConstantsWebToWasi(descriptor.fragment.constants),
            module: (descriptor.fragment.module as GPUShaderModule)[inner],
            targets: Array.from(descriptor.fragment.targets).map(target => {
                if (target) {
                    let writeMask: gfx.GpuColorWrite | undefined;
                    if (target.writeMask !== undefined)
                        writeMask = convertColorWriteWebToWasi(target.writeMask);
                    return {
                        ...target,
                        format: convertTextureFormatWebToWasi(target.format),
                        writeMask,
                    };
                } else {
                    return undefined;
                }
            }),
        }
    }

    return {
        ...descriptor,
        vertex,
        depthStencil,
        fragment,
        layout: convertGpuLayoutWebToWasi(descriptor.layout),
    };
}

function convertBufferToUint8Array(buffer: ArrayBufferView | ArrayBuffer | SharedArrayBuffer): Uint8Array {
    if (buffer instanceof Uint8Array) {
        return buffer;
    } else if (isTypedArray(buffer) || buffer instanceof DataView) {
        return new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    } else if (buffer instanceof ArrayBuffer || buffer instanceof SharedArrayBuffer) {
        return new Uint8Array(buffer);
    } else {
        throw new Unreachable;
    }
}

// helpers
type TypedArray = Int8Array | Uint8Array | Uint8ClampedArray | Int16Array | Uint16Array | Int32Array | Uint32Array | Float16Array | Float32Array | Float64Array | BigInt64Array | BigUint64Array;
function isTypedArray(value: unknown): value is TypedArray {
    return value instanceof Int8Array
        || value instanceof Uint8Array
        || value instanceof Int16Array
        || value instanceof Int32Array
        || value instanceof Uint16Array
        || value instanceof Uint32Array
        || value instanceof Uint8ClampedArray
        || value instanceof BigInt64Array
        || value instanceof BigUint64Array
        || ("Float16Array" in globalThis && value instanceof Float16Array)
        || value instanceof Float32Array
        || value instanceof Float64Array;
}

// The generated types say `Uint32Array`, but componentize-qjs only accepts typed arrays for `list<u8>`, and panics on any other `list<T>` that isn't a plain `Array`.
// componentize-js accept either, so only convert under componentize-qjs, which installs `globalThis.__cqjs`.
// See https://github.com/bytecodealliance/jco/issues/2532#issuecomment-7250530220
function toWitU32List(values: Uint32Array): Uint32Array {
    if ("__cqjs" in globalThis)
        return Array.from(values) as unknown as Uint32Array;
    return values;
}

function setBindGroup(
    encoder: gfx.GpuComputePassEncoder | gfx.GpuRenderPassEncoder | gfx.GpuRenderBundleEncoder,
    index: GPUIndex32,
    bindGroup: GPUBindGroup | null | undefined,
    dynamicOffsetsData?: Iterable<GPUBufferDynamicOffset> | Uint32Array,
    dynamicOffsetsDataStart?: GPUSize64,
    dynamicOffsetsDataLength?: GPUSize32,
) {
    let bindGroupGfx: gfx.GpuBindGroup | undefined;
    if (bindGroup)
        bindGroupGfx = bindGroup[inner];

    if ((dynamicOffsetsData === undefined || dynamicOffsetsData[Symbol.iterator]) && dynamicOffsetsDataStart === undefined && dynamicOffsetsDataLength === undefined) {
        // overload:
        // `undefined setBindGroup(GPUIndex32 index, GPUBindGroup? bindGroup, optional sequence<GPUBufferDynamicOffset> dynamicOffsets = []);`
        let dynamicOffsetsDataGfx: Uint32Array | undefined;
        if (dynamicOffsetsData) {
            if (dynamicOffsetsData instanceof Uint32Array) {
                dynamicOffsetsDataGfx = dynamicOffsetsData;
            } else {
                dynamicOffsetsDataGfx = new Uint32Array(dynamicOffsetsData);
            }
        }
        encoder.setBindGroup(index, bindGroupGfx, dynamicOffsetsDataGfx && toWitU32List(dynamicOffsetsDataGfx), undefined, undefined);
    } else if (dynamicOffsetsData instanceof Uint32Array && typeof dynamicOffsetsDataStart === "number" && typeof dynamicOffsetsDataLength === "number") {
        // overload:
        // `undefined setBindGroup(GPUIndex32 index, GPUBindGroup? bindGroup, [AllowShared] Uint32Array dynamicOffsetsData, GPUSize64 dynamicOffsetsDataStart, GPUSize32 dynamicOffsetsDataLength);`
        if (dynamicOffsetsDataStart + dynamicOffsetsDataLength > dynamicOffsetsData.length)
            throw new RangeError("dynamicOffsetsDataStart + dynamicOffsetsDataLength exceeds dynamicOffsetsData.length");
        encoder.setBindGroup(index, bindGroupGfx, toWitU32List(dynamicOffsetsData), numToBigInt(dynamicOffsetsDataStart), dynamicOffsetsDataLength);
    } else {
        throw new Unreachable;
    }
}

// When forwarding a method to gfx.[type].[method], always pass down objects (like `...descriptor`) so that if new fields are added and tsc can catch it.

export class GPU implements globalThis.GPU {
    [inner]: gfx.Gpu;
    #wgslLanguageFeatures: WGSLLanguageFeatures | undefined;

    constructor(k: symbol, i: gfx.Gpu) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPU' {
        return "GPU";
    }

    get wgslLanguageFeatures(): WGSLLanguageFeatures {
        if (!this.#wgslLanguageFeatures)
            this.#wgslLanguageFeatures = new WGSLLanguageFeatures(key, this[inner].wgslLanguageFeatures());
        return this.#wgslLanguageFeatures;
    }

    async requestAdapter(descriptor: GPURequestAdapterOptions = {}): Promise<GPUAdapter | null> {
        const adapter = await this[inner].requestAdapter(descriptor);
        if (adapter)
            return new GPUAdapter(key, adapter);
        return null;
    }

    getPreferredCanvasFormat(): GPUTextureFormat {
        return convertTextureFormatWasiToWeb(this[inner].getPreferredCanvasFormat());
    }
}

export class GPUAdapter implements globalThis.GPUAdapter {
    [inner]: gfx.GpuAdapter;
    #info: GPUAdapterInfo | undefined;
    #features: GPUSupportedFeatures | undefined;
    #limits: GPUSupportedLimits | undefined;

    constructor(k: symbol, i: gfx.GpuAdapter) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    async requestDevice(descriptor: GPUDeviceDescriptor = {}): Promise<GPUDevice> {
        let requiredFeatures: gfx.GpuFeatureName[] | undefined;
        if (descriptor.requiredFeatures) {
            requiredFeatures = [];
            for (const name of descriptor.requiredFeatures) {
                const converted = convertFeatureNameWebToWasi(name);
                if (converted === undefined)
                    // https://www.w3.org/TR/webgpu/#dom-gpuadapter-requestdevice
                    // > Reject promise with a TypeError.
                    // > Note: This is the same error that is produced if a feature name isn't known by the browser at all (in its GPUFeatureName definition).
                    throw new TypeError(`unsupported feature name "${name}"`);
                requiredFeatures.push(converted);
            }
        }

        let requiredLimits: gfx.RecordOptionGpuSize64 | undefined;
        if (descriptor.requiredLimits) {
            requiredLimits = new gfx.RecordOptionGpuSize64();
            for (const [key, value] of Object.entries(descriptor.requiredLimits)) {
                requiredLimits.add(key, numToBigIntOptional(value));
            }
        }

        try {
            return new GPUDevice(key, await this[inner].requestDevice({
                ...descriptor,
                requiredFeatures,
                requiredLimits,
            }));
        } catch (e) {
            if (e instanceof Error && "payload" in e)
                throw convertRequestDeviceErrorWasiToWeb((e as ComponentError<gfx.RequestDeviceError>).payload);
            throw e;
        }
    }

    requestAdapterInfo() {
        throw new Todo();
    }

    get __brand(): 'GPUAdapter' {
        return "GPUAdapter";
    }

    get info(): GPUAdapterInfo {
        // From the spec:
        // > The same object is returned each time. To create that object for the first time:
        // https://www.w3.org/TR/webgpu/#dom-gpuadapter-info
        if(!this.#info)
            this.#info = new GPUAdapterInfo(key, this[inner].info());
        return this.#info;
    }

    get features(): GPUSupportedFeatures {
        // From the spec:
        // > [SameObject] readonly attribute GPUSupportedFeatures features;
        // https://www.w3.org/TR/webgpu/#gpuadapter
        if(!this.#features)
            this.#features = new GPUSupportedFeatures(key, this[inner].features());
        return this.#features;
    }

    get limits(): GPUSupportedLimits {
        // From the spec:
        // > [SameObject] readonly attribute GPUSupportedLimits limits;
        // https://www.w3.org/TR/webgpu/#gpuadapter
        if(!this.#limits)
            this.#limits = new GPUSupportedLimits(key, this[inner].limits());
        return this.#limits;
    }
}

// The wit only exposes `has`, so the set-like members are built by probing every known name once.
// See https://github.com/WebAssembly/wasi-webgpu/issues/83
const knownFeatureNames: readonly GPUFeatureName[] = [
    "core-features-and-limits",
    "depth-clip-control",
    "depth32float-stencil8",
    "texture-compression-bc",
    "texture-compression-bc-sliced-3d",
    "texture-compression-etc2",
    "texture-compression-astc",
    "texture-compression-astc-sliced-3d",
    "timestamp-query",
    "indirect-first-instance",
    "shader-f16",
    "rg11b10ufloat-renderable",
    "bgra8unorm-storage",
    "float32-filterable",
    "float32-blendable",
    "clip-distances",
    "dual-source-blending",
    "subgroups",
    "texture-formats-tier1",
    "texture-formats-tier2",
    "primitive-index",
    "texture-component-swizzle",
];

const knownWgslLanguageFeatureNames: readonly string[] = [
    "readonly_and_readwrite_storage_textures",
    "packed_4x8_integer_dot_product",
    "unrestricted_pointer_parameters",
    "pointer_composite_access",
    "uniform_buffer_standard_layout",
    "texture_and_sampler_let",
    "subgroup_id",
    "subgroup_uniformity",
    "swizzle_assignment",
    "linear_indexing",
    "texture_formats_tier1",
];

export class GPUSupportedFeatures implements globalThis.GPUSupportedFeatures {
    [inner]: gfx.GpuSupportedFeatures;
    #supported: Set<string> | undefined;
    constructor(k: symbol, i: gfx.GpuSupportedFeatures) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUSupportedFeatures' {
        return "GPUSupportedFeatures";
    }
    get #set(): Set<string> {
        if (!this.#supported)
            this.#supported = new Set(knownFeatureNames.filter(name => this[inner].has(name)));
        return this.#supported;
    }
    get size(): number {
        return this.#set.size;
    }
    has(value: string): boolean {
        return this[inner].has(value);
    }
    forEach(callbackfn: (value: string, value2: string, set: ReadonlySet<string>) => void, thisArg?: any): void {
        for (const value of this.#set)
            callbackfn.call(thisArg, value, value, this);
    }
    entries(): SetIterator<[string, string]> {
        return this.#set.entries();
    }
    keys(): SetIterator<string> {
        return this.#set.keys();
    }
    values(): SetIterator<string> {
        return this.#set.values();
    }
    [Symbol.iterator](): SetIterator<string> {
        return this.#set.values();
    }
}

export class WGSLLanguageFeatures implements globalThis.WGSLLanguageFeatures {
    [inner]: gfx.WgslLanguageFeatures;
    #supported: Set<string> | undefined;
    constructor(k: symbol, i: gfx.WgslLanguageFeatures) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'WGSLLanguageFeatures' {
        return "WGSLLanguageFeatures";
    }
    get #set(): Set<string> {
        if (!this.#supported)
            this.#supported = new Set(knownWgslLanguageFeatureNames.filter(name => this[inner].has(name)));
        return this.#supported;
    }
    get size(): number {
        return this.#set.size;
    }
    has(value: string): boolean {
        return this[inner].has(value);
    }
    forEach(callbackfn: (value: string, value2: string, set: ReadonlySet<string>) => void, thisArg?: any): void {
        for (const value of this.#set)
            callbackfn.call(thisArg, value, value, this);
    }
    entries(): SetIterator<[string, string]> {
        return this.#set.entries();
    }
    keys(): SetIterator<string> {
        return this.#set.keys();
    }
    values(): SetIterator<string> {
        return this.#set.values();
    }
    [Symbol.iterator](): SetIterator<string> {
        return this.#set.values();
    }
}

export class GPUSupportedLimits implements globalThis.GPUSupportedLimits {
    [inner]: gfx.GpuSupportedLimits;

    constructor(k: symbol, i: gfx.GpuSupportedLimits) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUSupportedLimits' {
        return "GPUSupportedLimits";
    }

    get maxTextureDimension1D(): number {
        return this[inner].maxTextureDimension1D();
    }
    get maxTextureDimension2D(): number {
        return this[inner].maxTextureDimension2D();
    }
    get maxTextureDimension3D(): number {
        return this[inner].maxTextureDimension3D();
    }
    get maxTextureArrayLayers(): number {
        return this[inner].maxTextureArrayLayers();
    }
    get maxBindGroups(): number {
        return this[inner].maxBindGroups();
    }
    get maxBindGroupsPlusVertexBuffers(): number {
        return this[inner].maxBindGroupsPlusVertexBuffers();
    }
    get maxImmediateSize(): number {
        return this[inner].maxImmediateSize();
    }
    get maxBindingsPerBindGroup(): number {
        return this[inner].maxBindingsPerBindGroup();
    }
    get maxDynamicUniformBuffersPerPipelineLayout(): number {
        return this[inner].maxDynamicUniformBuffersPerPipelineLayout();
    }
    get maxDynamicStorageBuffersPerPipelineLayout(): number {
        return this[inner].maxDynamicStorageBuffersPerPipelineLayout();
    }
    get maxSampledTexturesPerShaderStage(): number {
        return this[inner].maxSampledTexturesPerShaderStage();
    }
    get maxSamplersPerShaderStage(): number {
        return this[inner].maxSamplersPerShaderStage();
    }
    get maxStorageBuffersPerShaderStage(): number {
        return this[inner].maxStorageBuffersPerShaderStage();
    }
    get maxStorageBuffersInVertexStage(): number {
        return this[inner].maxStorageBuffersInVertexStage();
    }
    get maxStorageBuffersInFragmentStage(): number {
        return this[inner].maxStorageBuffersInFragmentStage();
    }
    get maxStorageTexturesPerShaderStage(): number {
        return this[inner].maxStorageTexturesPerShaderStage();
    }
    get maxStorageTexturesInVertexStage(): number {
        return this[inner].maxStorageTexturesInVertexStage();
    }
    get maxStorageTexturesInFragmentStage(): number {
        return this[inner].maxStorageTexturesInFragmentStage();
    }
    get maxUniformBuffersPerShaderStage(): number {
        return this[inner].maxUniformBuffersPerShaderStage();
    }
    get maxUniformBufferBindingSize(): number {
        return bigIntToNum(this[inner].maxUniformBufferBindingSize());
    }
    get maxStorageBufferBindingSize(): number {
        return bigIntToNum(this[inner].maxStorageBufferBindingSize());
    }
    get minUniformBufferOffsetAlignment(): number {
        return this[inner].minUniformBufferOffsetAlignment();
    }
    get minStorageBufferOffsetAlignment(): number {
        return this[inner].minStorageBufferOffsetAlignment();
    }
    get maxVertexBuffers(): number {
        return this[inner].maxVertexBuffers();
    }
    get maxBufferSize(): number {
        return bigIntToNum(this[inner].maxBufferSize());
    }
    get maxVertexAttributes(): number {
        return this[inner].maxVertexAttributes();
    }
    get maxVertexBufferArrayStride(): number {
        return this[inner].maxVertexBufferArrayStride();
    }
    get maxInterStageShaderVariables(): number {
        return this[inner].maxInterStageShaderVariables();
    }
    get maxColorAttachments(): number {
        return this[inner].maxColorAttachments();
    }
    get maxColorAttachmentBytesPerSample(): number {
        return this[inner].maxColorAttachmentBytesPerSample();
    }
    get maxComputeWorkgroupStorageSize(): number {
        return this[inner].maxComputeWorkgroupStorageSize();
    }
    get maxComputeInvocationsPerWorkgroup(): number {
        return this[inner].maxComputeInvocationsPerWorkgroup();
    }
    get maxComputeWorkgroupSizeX(): number {
        return this[inner].maxComputeWorkgroupSizeX();
    }
    get maxComputeWorkgroupSizeY(): number {
        return this[inner].maxComputeWorkgroupSizeY();
    }
    get maxComputeWorkgroupSizeZ(): number {
        return this[inner].maxComputeWorkgroupSizeZ();
    }
    get maxComputeWorkgroupsPerDimension(): number {
        return this[inner].maxComputeWorkgroupsPerDimension();
    }
}

export class GPUAdapterInfo implements globalThis.GPUAdapterInfo {
    [inner]: gfx.GpuAdapterInfo;
    constructor(k: symbol, i: gfx.GpuAdapterInfo) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUAdapterInfo' {
        return "GPUAdapterInfo";
    }
    get vendor(): string {
        return this[inner].vendor();
    }
    get architecture(): string {
        return this[inner].architecture();
    }
    get device(): string {
        return this[inner].device();
    }
    get description(): string {
        return this[inner].description();
    }
    get isFallbackAdapter(): boolean {
        return this[inner].isFallbackAdapter();
    }
}

export class GPUDeviceLostInfo implements globalThis.GPUDeviceLostInfo {
    [inner]: gfx.GpuDeviceLostInfo;
    constructor(k: symbol, i: gfx.GpuDeviceLostInfo) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUDeviceLostInfo' {
        return "GPUDeviceLostInfo";
    }
    get reason(): GPUDeviceLostReason {
        return this[inner].reason();
    }
    get message(): string {
        return this[inner].message();
    }
}

export class GPUError implements globalThis.GPUError {
    #message: string;
    constructor(k: symbol, message: string) {
        privateConstructorCalled(k);
        this.#message = message;
    }
    get message(): string {
        return this.#message;
    }
}

export class GPUValidationError extends GPUError implements globalThis.GPUValidationError {
    constructor(message: string) {
        super(key, message);
    }
    get __brand(): 'GPUValidationError' {
        return "GPUValidationError";
    }
}

export class GPUOutOfMemoryError extends GPUError implements globalThis.GPUOutOfMemoryError {
    constructor(message: string) {
        super(key, message);
    }
    get __brand(): 'GPUOutOfMemoryError' {
        return "GPUOutOfMemoryError";
    }
}

export class GPUInternalError extends GPUError implements globalThis.GPUInternalError {
    constructor(message: string) {
        super(key, message);
    }
    get __brand(): 'GPUInternalError' {
        return "GPUInternalError";
    }
}

export class GPUPipelineError extends DOMException implements globalThis.GPUPipelineError {
    readonly reason: GPUPipelineErrorReason;
    constructor(message: string = "", options: GPUPipelineErrorInit) {
        super(message, "GPUPipelineError");
        this.reason = options.reason;
    }
    get __brand(): 'GPUPipelineError' {
        return "GPUPipelineError";
    }
}

export class GPUDevice extends EventTarget implements globalThis.GPUDevice {
    [inner]: gfx.GpuDevice;
    #adapterInfo: GPUAdapterInfo | undefined;
    #lost: Promise<GPUDeviceLostInfo> | undefined;
    #queue: GPUQueue | undefined;
    #features: GPUSupportedFeatures | undefined;
    #limits: GPUSupportedLimits | undefined;

    constructor(k: symbol, i: gfx.GpuDevice) {
        privateConstructorCalled(k);
        super();
        this[inner] = i;
    }
    get __brand(): 'GPUDevice' {
        return "GPUDevice";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    get lost(): Promise<GPUDeviceLostInfo> {
        if(!this.#lost) {
            // The generated types declare `lost()` as `PromiseLike`, but componentize-qjs returns a non-thenable future reader (`.read()` yields the value). So read it only if it isn't thenable.
            // See https://github.com/bytecodealliance/jco/issues/2532
            const lost = this[inner].lost() as PromiseLike<gfx.GpuDeviceLostInfo> | { read(): Promise<gfx.GpuDeviceLostInfo> };
            let info: Promise<gfx.GpuDeviceLostInfo>;
            if ('then' in lost && typeof lost.then === 'function') {
                info = Promise.resolve(lost as PromiseLike<gfx.GpuDeviceLostInfo>);
            } else {
                info = (lost as { read(): Promise<gfx.GpuDeviceLostInfo> }).read();
            }
            this.#lost = info.then(info => new GPUDeviceLostInfo(key, info));
        }
        return this.#lost;
    }
    get features(): GPUSupportedFeatures {
        // From the spec:
        // > [SameObject] readonly attribute GPUSupportedFeatures features;
        // https://www.w3.org/TR/webgpu/#gpudevice
        if(!this.#features)
            this.#features = new GPUSupportedFeatures(key, this[inner].features());
        return this.#features;
    }
    get limits(): GPUSupportedLimits {
        // From the spec:
        // > [SameObject] readonly attribute GPUSupportedLimits limits;
        // https://www.w3.org/TR/webgpu/#gpudevice
        if(!this.#limits)
            this.#limits = new GPUSupportedLimits(key, this[inner].limits());
        return this.#limits;
    }
    get queue(): GPUQueue {
        // From the spec:
        // > [SameObject] readonly attribute GPUQueue queue;
        // https://www.w3.org/TR/webgpu/#gpudevice
        if(!this.#queue)
            this.#queue = new GPUQueue(key, this[inner].queue());
        return this.#queue;
    }
    get adapterInfo(): GPUAdapterInfo {
        // From the spec:
        // > The same object is returned each time. To create that object for the first time:
        // https://www.w3.org/TR/webgpu/#dom-gpudevice-adapterinfo
        if(!this.#adapterInfo)
            this.#adapterInfo = new GPUAdapterInfo(key, this[inner].adapterInfo());
        return this.#adapterInfo;
    }

    destroy(): undefined {
        this[inner].destroy();
    }

    createBuffer(descriptor: GPUBufferDescriptor): GPUBuffer {
        return new GPUBuffer(key, this[inner].createBuffer({
            ...descriptor,
            size: numToBigInt(descriptor.size),
            usage: convertBufferUsageWebToWasi(descriptor.usage),
        }));
    }

    createTexture(descriptor: GPUTextureDescriptor): GPUTexture {
        let dimension: gfx.GpuTextureDimension | undefined;
        if(descriptor.dimension)
            dimension = convertTextureDimensionWebToWasi(descriptor.dimension);
        let viewFormats: gfx.GpuTextureFormat[] | undefined;
        if(descriptor.viewFormats)
            viewFormats = Array.from(descriptor.viewFormats).map(f => convertTextureFormatWebToWasi(f));
        let textureBindingViewDimension: gfx.GpuTextureViewDimension | undefined;
        if(descriptor.textureBindingViewDimension)
            textureBindingViewDimension = convertTextureViewDimensionWebToWasi(descriptor.textureBindingViewDimension);
        return new GPUTexture(key, this[inner].createTexture({
            ...descriptor,
            size: convertExtent3DWebToWasi(descriptor.size),
            format: convertTextureFormatWebToWasi(descriptor.format),
            usage: convertTextureUsageWebToWasi(descriptor.usage),
            dimension,
            viewFormats,
            textureBindingViewDimension,
        }));
    }

    createSampler(descriptor?: GPUSamplerDescriptor): GPUSampler {
        return new GPUSampler(key, this[inner].createSampler(descriptor));
    }

    createBindGroupLayout(descriptor: GPUBindGroupLayoutDescriptor): GPUBindGroupLayout {
        return new GPUBindGroupLayout(key, this[inner].createBindGroupLayout({
            ...descriptor,
            entries: Array.from(descriptor.entries).map(entry => {
                let buffer: gfx.GpuBufferBindingLayout | undefined;
                if (entry.buffer) {
                    buffer = {
                        ...entry.buffer,
                        minBindingSize: numToBigIntOptional(entry.buffer.minBindingSize),
                    }
                }
                let texture: gfx.GpuTextureBindingLayout | undefined;
                if (entry.texture) {
                    let viewDimension: gfx.GpuTextureViewDimension | undefined;
                    if(entry.texture.viewDimension)
                        viewDimension = convertTextureViewDimensionWebToWasi(entry.texture.viewDimension)
                    texture = {
                        ...entry.texture,
                        viewDimension,
                    }
                }
                let storageTexture: gfx.GpuStorageTextureBindingLayout | undefined;
                if (entry.storageTexture) {
                    let viewDimension: gfx.GpuTextureViewDimension | undefined;
                    if(entry.storageTexture.viewDimension)
                        viewDimension = convertTextureViewDimensionWebToWasi(entry.storageTexture.viewDimension)
                    storageTexture = {
                        ...entry.storageTexture,
                        viewDimension,
                        format: convertTextureFormatWebToWasi(entry.storageTexture.format),
                    }
                }
                return {
                    ...entry,
                    visibility: convertShaderStageWebToWasi(entry.visibility),
                    buffer,
                    texture,
                    storageTexture,
                };
            }),
        }));
    }

    createPipelineLayout(descriptor: GPUPipelineLayoutDescriptor): GPUPipelineLayout {
        return new GPUPipelineLayout(key, this[inner].createPipelineLayout({
            ...descriptor,
            bindGroupLayouts: Array.from(descriptor.bindGroupLayouts).map(bindGroup => {
                if(bindGroup instanceof GPUBindGroupLayout) {
                    return bindGroup[inner];
                } else if (bindGroup === null || bindGroup === undefined) {
                    return undefined;
                } else {
                    throw new Unreachable;
                }
            }),
        }));
    }

    createBindGroup(descriptor: GPUBindGroupDescriptor): GPUBindGroup {
        return new GPUBindGroup(key, this[inner].createBindGroup({
            ...descriptor,
            entries: Array.from(descriptor.entries).map(entry => {
                return {
                    ...entry,
                    resource: convertGpuBindingResourceWebToWasi(entry.resource),
                }
            }),
            layout: (descriptor.layout as GPUBindGroupLayout)[inner],
        }));
    }

    createShaderModule(descriptor: GPUShaderModuleDescriptor) {
        let compilationHints: gfx.GpuShaderModuleCompilationHint[] | undefined;
        if (descriptor.compilationHints) {
            compilationHints = Array.from(descriptor.compilationHints).map(hint => {
                let layout: gfx.GpuLayoutMode | undefined;
                if (hint.layout) {
                    layout = convertGpuLayoutWebToWasi(hint.layout);
                }
                return {
                    ...hint,
                    layout,
                }
            });
        }

        return new GPUShaderModule(key, this[inner].createShaderModule({
            ...descriptor,
            compilationHints,
        }));
    }

    createComputePipeline(descriptor: GPUComputePipelineDescriptor) {
        return new GPUComputePipeline(key, this[inner].createComputePipeline(convertComputePipelineDescriptorWebToWasi(descriptor)));
    }

    createRenderPipeline(descriptor: GPURenderPipelineDescriptor): GPURenderPipeline {
        return new GPURenderPipeline(key, this[inner].createRenderPipeline(convertRenderPipelineDescriptorWebToWasi(descriptor)));
    }

    async createComputePipelineAsync(descriptor: GPUComputePipelineDescriptor): Promise<GPUComputePipeline> {
        const gfxDescriptor = convertComputePipelineDescriptorWebToWasi(descriptor);
        try {
            const gfxPipeline = await this[inner].createComputePipelineAsync(gfxDescriptor);
            return new GPUComputePipeline(key, gfxPipeline);
        } catch (e) {
            if (e instanceof Error && "payload" in e)
                throw convertCreatePipelineErrorWasiToWeb((e as ComponentError<gfx.CreatePipelineError>).payload);
            throw e;
        }
    }

    async createRenderPipelineAsync(descriptor: GPURenderPipelineDescriptor): Promise<GPURenderPipeline> {
        const gfxDescriptor = convertRenderPipelineDescriptorWebToWasi(descriptor);
        try {
            const gfxPipeline = await this[inner].createRenderPipelineAsync(gfxDescriptor);
            return new GPURenderPipeline(key, gfxPipeline);
        } catch (e) {
            if (e instanceof Error && "payload" in e)
                throw convertCreatePipelineErrorWasiToWeb((e as ComponentError<gfx.CreatePipelineError>).payload);
            throw e;
        }
    }

    createCommandEncoder(descriptor: GPUCommandEncoderDescriptor = {}): GPUCommandEncoder {
        return new GPUCommandEncoder(key, this[inner].createCommandEncoder(descriptor));
    }

    createRenderBundleEncoder(descriptor: GPURenderBundleEncoderDescriptor): GPURenderBundleEncoder {
        let depthStencilFormat: gfx.GpuTextureFormat | undefined;
        if(descriptor.depthStencilFormat)
            depthStencilFormat = convertTextureFormatWebToWasi(descriptor.depthStencilFormat);
        return new GPURenderBundleEncoder(key, this[inner].createRenderBundleEncoder({
            ...descriptor,
            colorFormats: Array.from(descriptor.colorFormats).map(colorFormat => {
                if(colorFormat) {
                    return convertTextureFormatWebToWasi(colorFormat)
                } {
                    return undefined;
                }
            }),
            depthStencilFormat,
        }));
    }

    createQuerySet(descriptor: GPUQuerySetDescriptor): GPUQuerySet {
        return new GPUQuerySet(key, this[inner].createQuerySet(descriptor));
    }

    pushErrorScope(filter: GPUErrorFilter): undefined {
        this[inner].pushErrorScope(filter);
    }

    async popErrorScope(): Promise<GPUError | null> {
        let result: gfx.GpuError | undefined;
        try {
            result = await this[inner].popErrorScope();
        } catch (e) {
            if (e instanceof Error && "payload" in e)
                throw new DOMException((e as ComponentError<gfx.PopErrorScopeError>).payload.message, "OperationError");
            throw e;
        }
        if(result) {
            return convertGpuErrorWasiToWeb(result);
        } else {
            return null;
        }
    }

    importExternalTexture(descriptor: GPUExternalTextureDescriptor): GPUExternalTexture {
        throw new Unimplemented;
    }
    onuncapturederror: ((this: globalThis.GPUDevice, ev: GPUUncapturedErrorEvent) => any) | null = null;
}

export class GPURenderBundleEncoder implements globalThis.GPURenderBundleEncoder {
    [inner]: gfx.GpuRenderBundleEncoder;

    constructor(k: symbol, i: gfx.GpuRenderBundleEncoder) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    setImmediates(rangeOffset: GPUSize32, data: GPUAllowSharedBufferSource, dataOffset?: GPUSize64, dataSize?: GPUSize64): undefined {
        // From the spec:
        // > dataOffset: Offset into data to begin writing from. Given in elements if data is a TypedArray and bytes otherwise.
        // > dataSize: Size of content to write from data. Given in elements if data is a TypedArray and bytes otherwise.
        // https://www.w3.org/TR/webgpu/#dom-gpubindingcommandsmixin-setimmediates
        let elementSize = 1;
        if (isTypedArray(data)) {
            elementSize = data.BYTES_PER_ELEMENT;
        }
        this[inner].setImmediates(
            rangeOffset,
            convertBufferToUint8Array(data),
            dataOffset === undefined ? undefined : numToBigInt(dataOffset) * BigInt(elementSize),
            dataSize === undefined ? undefined : numToBigInt(dataSize) * BigInt(elementSize)
        );
    }
    get __brand(): 'GPURenderBundleEncoder' {
        return "GPURenderBundleEncoder";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    finish(descriptor?: GPURenderBundleDescriptor): GPURenderBundle {
        return new GPURenderBundle(key, this[inner].finish(descriptor));
    }
    pushDebugGroup(groupLabel: string): undefined {
        this[inner].pushDebugGroup(groupLabel);
    }
    popDebugGroup(): undefined {
        this[inner].popDebugGroup();
    }
    insertDebugMarker(markerLabel: string): undefined {
        this[inner].insertDebugMarker(markerLabel);
    }
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsets?: Iterable<GPUBufferDynamicOffset>): undefined;
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsetsData: Uint32Array, dynamicOffsetsDataStart: GPUSize64, dynamicOffsetsDataLength: GPUSize32): undefined;
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsetsData?: Iterable<GPUBufferDynamicOffset> | Uint32Array, dynamicOffsetsDataStart?: GPUSize64, dynamicOffsetsDataLength?: GPUSize32): undefined {
        setBindGroup(this[inner], index, bindGroup, dynamicOffsetsData, dynamicOffsetsDataStart, dynamicOffsetsDataLength);
    }
    setPipeline(pipeline: GPURenderPipeline): undefined {
        this[inner].setPipeline(pipeline[inner]);
    }
    setIndexBuffer(buffer: GPUBuffer, indexFormat: GPUIndexFormat, offset?: GPUSize64, size?: GPUSize64): undefined {
        this[inner].setIndexBuffer(buffer[inner], indexFormat, numToBigIntOptional(offset), numToBigIntOptional(size));
    }
    setVertexBuffer(slot: GPUIndex32, buffer: GPUBuffer | null | undefined, offset?: GPUSize64, size?: GPUSize64): undefined {
        let gfxBuffer: gfx.GpuBuffer | undefined;
        if (buffer)
            gfxBuffer = buffer[inner];
        this[inner].setVertexBuffer(slot, gfxBuffer, numToBigIntOptional(offset), numToBigIntOptional(size));
    }
    draw(vertexCount: GPUSize32, instanceCount?: GPUSize32, firstVertex?: GPUSize32, firstInstance?: GPUSize32): undefined {
        this[inner].draw(vertexCount, instanceCount, firstVertex, firstInstance);
    }
    drawIndexed(indexCount: GPUSize32, instanceCount?: GPUSize32, firstIndex?: GPUSize32, baseVertex?: GPUSignedOffset32, firstInstance?: GPUSize32): undefined {
        this[inner].drawIndexed(indexCount, instanceCount, firstIndex, baseVertex, firstInstance);
    }
    drawIndirect(indirectBuffer: GPUBuffer, indirectOffset: GPUSize64): undefined {
        this[inner].drawIndirect(indirectBuffer[inner], numToBigInt(indirectOffset));
    }
    drawIndexedIndirect(indirectBuffer: GPUBuffer, indirectOffset: GPUSize64): undefined {
        this[inner].drawIndexedIndirect(indirectBuffer[inner], numToBigInt(indirectOffset));
    }
}

export class GPURenderBundle implements globalThis.GPURenderBundle {
    [inner]: gfx.GpuRenderBundle;
    constructor(k: symbol, i: gfx.GpuRenderBundle) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPURenderBundle' {
        return "GPURenderBundle";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export class GPUShaderModule implements globalThis.GPUShaderModule {
    [inner]: gfx.GpuShaderModule;

    constructor(k: symbol, i: gfx.GpuShaderModule) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUShaderModule' {
        return "GPUShaderModule";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }

    async getCompilationInfo(): Promise<GPUCompilationInfo> {
        return new GPUCompilationInfo(key, await this[inner].getCompilationInfo());
    }
}

export class GPUCompilationInfo implements globalThis.GPUCompilationInfo {
    [inner]: gfx.GpuCompilationInfo;

    constructor(k: symbol, i: gfx.GpuCompilationInfo) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUCompilationInfo' {
        return 'GPUCompilationInfo';
    }
    get messages(): GPUCompilationMessage[] {
        return this[inner].messages().map(m => new GPUCompilationMessage(key, m));
    }
}

export class GPUCompilationMessage implements globalThis.GPUCompilationMessage {
    [inner]: gfx.GpuCompilationMessage;

    constructor(k: symbol, i: gfx.GpuCompilationMessage) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUCompilationMessage' {
        return 'GPUCompilationMessage';
    }
    get message(): string {
        return this[inner].message();
    }
    get type(): GPUCompilationMessageType {
        return this[inner].type();
    }
    get lineNum(): number {
        return bigIntToNum(this[inner].lineNum());
    }
    get linePos(): number {
        return bigIntToNum(this[inner].linePos());
    }
    get offset(): number {
        return bigIntToNum(this[inner].offset());
    }
    get length(): number {
        return bigIntToNum(this[inner].length());
    }
}

export class GPUComputePipeline implements globalThis.GPUComputePipeline {
    [inner]: gfx.GpuComputePipeline;

    constructor(k: symbol, i: gfx.GpuComputePipeline) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUComputePipeline' {
        return "GPUComputePipeline";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }

    getBindGroupLayout(index: number): GPUBindGroupLayout {
        return new GPUBindGroupLayout(key, this[inner].getBindGroupLayout(index));
    }
}

export class GPUPipelineLayout implements globalThis.GPUPipelineLayout {
    [inner]: gfx.GpuPipelineLayout;

    constructor(k: symbol, i: gfx.GpuPipelineLayout) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUPipelineLayout' {
        return "GPUPipelineLayout";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export class GPURenderPipeline implements globalThis.GPURenderPipeline {
    [inner]: gfx.GpuRenderPipeline;

    constructor(k: symbol, i: gfx.GpuRenderPipeline) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPURenderPipeline' {
        return "GPURenderPipeline";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    getBindGroupLayout(index: number): GPUBindGroupLayout {
        return new GPUBindGroupLayout(key, this[inner].getBindGroupLayout(index));
    }
}

export class GPUBuffer implements globalThis.GPUBuffer {
    [inner]: gfx.GpuBuffer;
    _mappedRangeBuffer: Uint8Array<ArrayBuffer> | undefined;
    _mappedRangeOffset: bigint | undefined;
    _mappedRangeSize: bigint | undefined;

    constructor(k: symbol, i: gfx.GpuBuffer) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUBuffer' {
        return "GPUBuffer";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }

    get size(): GPUSize64Out {
        return bigIntToNum(this[inner].size());
    }

    get usage(): GPUFlagsConstant {
        return convertBufferUsageWasiToWeb(this[inner].usage());
    }

    get mapState(): GPUBufferMapState {
        return this[inner].mapState();
    }

    async mapAsync(
        mode: GPUMapModeFlags,
        offset?: GPUSize64,
        size?: GPUSize64
    ): Promise<undefined> {
        await this[inner].mapAsync(convertMapModeWebToWasi(mode), numToBigIntOptional(offset), numToBigIntOptional(size));
    }

    getMappedRange(
        offset?: GPUSize64,
        size?: GPUSize64
    ): ArrayBuffer {
        try {
            this._mappedRangeBuffer = this[inner].getMappedRangeGetWithCopy(numToBigIntOptional(offset), numToBigIntOptional(size)) as Uint8Array<ArrayBuffer>;
        } catch (e) {
            if (e instanceof Error && "payload" in e)
                throw convertGetMappedRangeErrorWasiToWeb((e as ComponentError<gfx.GetMappedRangeError>).payload);
            throw e;
        }
        this._mappedRangeOffset = numToBigIntOptional(offset);
        this._mappedRangeSize = numToBigIntOptional(size);
        return this._mappedRangeBuffer.buffer;
    }

    unmap(): undefined {
        if (this._mappedRangeBuffer) {
            this[inner].getMappedRangeSetWithCopy(this._mappedRangeBuffer, this._mappedRangeOffset, this._mappedRangeSize);
            this._mappedRangeBuffer = undefined;
            this._mappedRangeOffset = undefined;
            this._mappedRangeSize = undefined;
        }
        this[inner].unmap();
    }

    destroy(): undefined {
        this[inner].destroy();
    }
}

export class GPUQueue implements globalThis.GPUQueue {
    [inner]: gfx.GpuQueue;

    constructor(k: symbol, i: gfx.GpuQueue) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUQueue' {
        return "GPUQueue";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }

    submit(commandBuffers: Iterable<GPUCommandBuffer>): undefined {
        this[inner].submit(Array.from(commandBuffers).map((cb) => cb[inner]));
    }

    async onSubmittedWorkDone(): Promise<undefined> {
        await this[inner].onSubmittedWorkDone();
    }

    writeBuffer(
        buffer: GPUBuffer,
        bufferOffset: GPUSize64,
        data: BufferSource | SharedArrayBuffer,
        dataOffset?: GPUSize64,
        size?: GPUSize64
    ): undefined {
        // From the spec:
        // > dataOffset: Offset in into data to begin writing from. Given in elements if data is a `TypedArray` and bytes otherwise.
        // > size: Size of content to write from data to buffer. Given in elements if data is a `TypedArray` and bytes otherwise.
        // https://www.w3.org/TR/webgpu/#dom-gpuqueue-writebuffer
        let elementSize = 1;
        if (isTypedArray(data)) {
            elementSize = data.BYTES_PER_ELEMENT;
        }

        try {
            this[inner].writeBufferWithCopy(
                buffer[inner],
                numToBigInt(bufferOffset),
                convertBufferToUint8Array(data),
                dataOffset === undefined ? undefined : numToBigInt(dataOffset) * BigInt(elementSize),
                size === undefined ? undefined : numToBigInt(size) * BigInt(elementSize)
            );
        } catch (e) {
            if (e instanceof Error && "payload" in e)
                throw new DOMException((e as ComponentError<gfx.WriteBufferError>).payload.message, "OperationError");
            throw e;
        }
    }

    writeTexture(
        destination: GPUTexelCopyTextureInfo,
        data: BufferSource | SharedArrayBuffer,
        dataLayout: GPUTexelCopyBufferLayout,
        size: GPUExtent3D
    ): undefined {
        let destinationTexture = (destination.texture as GPUTexture)[inner];
        let destinationOrigin: gfx.GpuOrigin3D | undefined;
        if(destination.origin) {
            destinationOrigin = convertOrigin3DWebToWasi(destination.origin);
        }
        this[inner].writeTextureWithCopy(
            {
                ...destination,
                texture: destinationTexture,
                origin: destinationOrigin,
            },
            convertBufferToUint8Array(data),
            {
                ...dataLayout,
                offset: numToBigIntOptional(dataLayout.offset)
            },
            convertExtent3DWebToWasi(size)
        );
    }

    copyExternalImageToTexture(
        source: GPUCopyExternalImageSourceInfo,
        destination: GPUCopyExternalImageDestInfo,
        copySize: GPUExtent3D
    ): undefined {
        throw new Todo();
    }
}

export class GPUBindGroupLayout implements globalThis.GPUBindGroupLayout {
    [inner]: gfx.GpuBindGroupLayout;

    constructor(k: symbol, i: gfx.GpuBindGroupLayout) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUBindGroupLayout' {
        return "GPUBindGroupLayout";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export class GPUBindGroup implements globalThis.GPUBindGroup {
    [inner]: gfx.GpuBindGroup;

    constructor(k: symbol, i: gfx.GpuBindGroup) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUBindGroup' {
        return "GPUBindGroup";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export class GPUSampler implements globalThis.GPUSampler {
    [inner]: gfx.GpuSampler;

    constructor(k: symbol, i: gfx.GpuSampler) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUSampler' {
        return "GPUSampler";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export class GPUTextureView implements globalThis.GPUTextureView {
    [inner]: gfx.GpuTextureView;

    constructor(k: symbol, i: gfx.GpuTextureView) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUTextureView' {
        return "GPUTextureView";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export class GPUTexture implements globalThis.GPUTexture {
    [inner]: gfx.GpuTexture;

    constructor(k: symbol, i: gfx.GpuTexture) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPUTexture' {
        return "GPUTexture";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    get width(): number {
        return this[inner].width();
    }
    get height(): number {
        return this[inner].height();
    }
    get depthOrArrayLayers(): number {
        return this[inner].depthOrArrayLayers();
    }
    get mipLevelCount(): number {
        return this[inner].mipLevelCount();
    }
    get sampleCount(): number {
        return this[inner].sampleCount();
    }
    get dimension(): GPUTextureDimension {
        return convertTextureDimensionWasiToWeb(this[inner].dimension());
    }
    get format(): GPUTextureFormat {
        return convertTextureFormatWasiToWeb(this[inner].format());
    }
    get usage(): number {
        return convertTextureUsageWasiToWeb(this[inner].usage());
    }
    createView(descriptor?: GPUTextureViewDescriptor): GPUTextureView {
        let gfxDescriptor: gfx.GpuTextureViewDescriptor | undefined;
        if (descriptor) {
            let format: gfx.GpuTextureFormat | undefined;
            if (descriptor.format)
                format = convertTextureFormatWebToWasi(descriptor.format);
            let dimension: gfx.GpuTextureViewDimension | undefined;
            if (descriptor.dimension)
                dimension = convertTextureViewDimensionWebToWasi(descriptor.dimension);
            let usage: gfx.GpuTextureUsage | undefined;
            if (descriptor.usage !== undefined)
                usage = convertTextureUsageWebToWasi(descriptor.usage);
            gfxDescriptor = {
                ...descriptor,
                dimension,
                format,
                usage,
            };
        }
        return new GPUTextureView(key, this[inner].createView(gfxDescriptor));
    }
    destroy(): undefined {
        this[inner].destroy();
    }
}

// wasi:webgpu has no external texture, so this is never constructed. It exists so `instanceof GPUExternalTexture` in WebGPU spec tests works.
export class GPUExternalTexture implements globalThis.GPUExternalTexture {
    constructor(k: symbol) {
        privateConstructorCalled(k);
    }
    get __brand(): 'GPUExternalTexture' {
        return "GPUExternalTexture";
    }
    label = "";
}

export class GPUCommandEncoder implements globalThis.GPUCommandEncoder {
    [inner]: gfx.GpuCommandEncoder;

    constructor(k: symbol, i: gfx.GpuCommandEncoder) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUCommandEncoder' {
        return "GPUCommandEncoder";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    beginRenderPass(descriptor: GPURenderPassDescriptor): GPURenderPassEncoder {
        let colorAttachments: (gfx.GpuRenderPassColorAttachment | undefined)[] = Array.from(descriptor.colorAttachments).map(colorAttachment => {
            let resolveTarget: gfx.GpuTextureView | undefined;
            if (colorAttachment?.resolveTarget)
                resolveTarget = convertGpuTextureViewWebToWasi(colorAttachment.resolveTarget);
            let clearValue: gfx.GpuColor | undefined;
            if (colorAttachment?.clearValue)
                clearValue = convertColorWebToWasi(colorAttachment.clearValue);
            if (colorAttachment) {
                return {
                    ...colorAttachment,
                    view: convertGpuTextureViewWebToWasi(colorAttachment.view),
                    resolveTarget,
                    clearValue,
                }
            } else {
                return undefined;
            }
        });
        let depthStencilAttachment: gfx.GpuRenderPassDepthStencilAttachment | undefined;
        if (descriptor.depthStencilAttachment) {
            depthStencilAttachment = {
                ...descriptor.depthStencilAttachment,
                view: convertGpuTextureViewWebToWasi(descriptor.depthStencilAttachment.view),
            };
        }
        let timestampWrites: gfx.GpuRenderPassTimestampWrites | undefined;
        if (descriptor.timestampWrites) {
            timestampWrites = {
                ...descriptor.timestampWrites,
                querySet: (descriptor.timestampWrites.querySet as GPUQuerySet)[inner],
            };
        }
        let occlusionQuerySet: gfx.GpuQuerySet | undefined;
        if (descriptor.occlusionQuerySet)
            occlusionQuerySet = (descriptor.occlusionQuerySet as GPUQuerySet)[inner];
        return new GPURenderPassEncoder(key, this[inner].beginRenderPass({
            ...descriptor,
            colorAttachments,
            depthStencilAttachment,
            timestampWrites,
            occlusionQuerySet,
            maxDrawCount: numToBigIntOptional(descriptor.maxDrawCount),
        }));
    }
    beginComputePass(descriptor?: GPUComputePassDescriptor): GPUComputePassEncoder {
        let timestampWrites: gfx.GpuComputePassTimestampWrites | undefined;
        if (descriptor?.timestampWrites) {
            timestampWrites = {
                ...descriptor.timestampWrites,
                querySet: (descriptor.timestampWrites.querySet as GPUQuerySet)[inner],
            }
        }
        return new GPUComputePassEncoder(key, this[inner].beginComputePass({
            ...descriptor,
            timestampWrites,
        }));
    }
    copyBufferToBuffer(source: GPUBuffer, destination: GPUBuffer, size?: GPUSize64): undefined;
    copyBufferToBuffer(source: GPUBuffer, sourceOffset: GPUSize64, destination: GPUBuffer, destinationOffset: GPUSize64, size?: GPUSize64): undefined;
    copyBufferToBuffer(source: GPUBuffer, arg2: GPUBuffer | GPUSize64, arg3?: GPUBuffer | GPUSize64, destinationOffset?: GPUSize64, size?: GPUSize64): undefined {
        if (arg2 instanceof GPUBuffer && (typeof arg3 === "number" || arg3 === undefined)) {
            // (source, destination, size?)
            const destination: GPUBuffer = arg2;
            const size: GPUSize64 | undefined = arg3;
            this[inner].copyBufferToBuffer(
                source[inner],
                undefined,
                destination[inner],
                undefined,
                numToBigIntOptional(size)
            );
        } else if (typeof arg2 === "number" && arg3 instanceof GPUBuffer) {
            // (source, sourceOffset, destination, destinationOffset, size?)
            const sourceOffset: GPUSize64 | undefined = arg2;
            const destination: GPUBuffer = arg3;
            this[inner].copyBufferToBuffer(
                source[inner],
                numToBigInt(sourceOffset),
                destination[inner],
                numToBigIntOptional(destinationOffset),
                numToBigIntOptional(size)
            );
        } else {
            throw new Unreachable;
        }
    }
    copyBufferToTexture(source: GPUTexelCopyBufferInfo, destination: GPUTexelCopyTextureInfo, copySize: GPUExtent3D): undefined {
        let destinationOrigin: gfx.GpuOrigin3D | undefined;
        if(destination.origin)
            destinationOrigin = convertOrigin3DWebToWasi(destination.origin);
        this[inner].copyBufferToTexture(
            {
                ...source,
                buffer: (source.buffer as GPUBuffer)[inner],
                offset: numToBigIntOptional(source.offset)
            },
            {
                ...destination,
                texture: (destination.texture as GPUTexture)[inner],
                origin: destinationOrigin,
            },
            convertExtent3DWebToWasi(copySize)
        );
    }
    copyTextureToBuffer(source: GPUTexelCopyTextureInfo, destination: GPUTexelCopyBufferInfo, copySize: GPUExtent3D): undefined {
        let sourceOrigin: gfx.GpuOrigin3D | undefined;
        if(source.origin)
            sourceOrigin = convertOrigin3DWebToWasi(source.origin);
        this[inner].copyTextureToBuffer(
            {
                ...source,
                texture: (source.texture as GPUTexture)[inner],
                origin: sourceOrigin
            },
            {
                ...destination,
                buffer: (destination.buffer as GPUBuffer)[inner],
                offset: numToBigIntOptional(destination.offset),
            },
            convertExtent3DWebToWasi(copySize)
        );
    }
    copyTextureToTexture(source: GPUTexelCopyTextureInfo, destination: GPUTexelCopyTextureInfo, copySize: GPUExtent3D): undefined {
        let sourceOrigin: gfx.GpuOrigin3D | undefined;
        if(source.origin)
            sourceOrigin = convertOrigin3DWebToWasi(source.origin);
        let destinationOrigin: gfx.GpuOrigin3D | undefined;
        if(destination.origin)
            destinationOrigin = convertOrigin3DWebToWasi(destination.origin);
        this[inner].copyTextureToTexture(
            {
                ...source,
                texture: (source.texture as GPUTexture)[inner],
                origin: sourceOrigin
            },
            {
                ...destination,
                texture: (destination.texture as GPUTexture)[inner],
                origin: destinationOrigin,
            },
            convertExtent3DWebToWasi(copySize)
        );
    }
    clearBuffer(buffer: GPUBuffer, offset?: GPUSize64, size?: GPUSize64): undefined {
        this[inner].clearBuffer(
            buffer[inner],
            numToBigIntOptional(offset),
            numToBigIntOptional(size),
        );
    }
    resolveQuerySet(querySet: GPUQuerySet, firstQuery: GPUSize32, queryCount: GPUSize32, destination: GPUBuffer, destinationOffset: GPUSize64): undefined {
        this[inner].resolveQuerySet(querySet[inner], firstQuery, queryCount, destination[inner], numToBigInt(destinationOffset));
    }
    finish(descriptor?: GPUCommandBufferDescriptor): GPUCommandBuffer {
        return new GPUCommandBuffer(key, this[inner].finish(descriptor));
    }
    pushDebugGroup(groupLabel: string): undefined {
        this[inner].pushDebugGroup(groupLabel);
    }
    popDebugGroup(): undefined {
        this[inner].popDebugGroup();
    }
    insertDebugMarker(markerLabel: string): undefined {
        this[inner].insertDebugMarker(markerLabel);
    }
}

export class GPUComputePassEncoder implements globalThis.GPUComputePassEncoder {
    [inner]: gfx.GpuComputePassEncoder;

    constructor(k: symbol, i: gfx.GpuComputePassEncoder) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUComputePassEncoder' {
        return "GPUComputePassEncoder";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    setPipeline(pipeline: GPUComputePipeline): undefined {
        this[inner].setPipeline(pipeline[inner]);
    }
    dispatchWorkgroups(workgroupCountX: GPUSize32, workgroupCountY?: GPUSize32, workgroupCountZ?: GPUSize32): undefined {
        this[inner].dispatchWorkgroups(workgroupCountX, workgroupCountY, workgroupCountZ);
    }
    dispatchWorkgroupsIndirect(indirectBuffer: GPUBuffer, indirectOffset: GPUSize64): undefined {
        this[inner].dispatchWorkgroupsIndirect(indirectBuffer[inner], numToBigInt(indirectOffset));
    }
    end(): undefined {
        this[inner].end();
    }
    pushDebugGroup(groupLabel: string): undefined {
        this[inner].pushDebugGroup(groupLabel);
    }
    popDebugGroup(): undefined {
        this[inner].popDebugGroup();
    }
    insertDebugMarker(markerLabel: string): undefined {
        this[inner].insertDebugMarker(markerLabel);
    }

    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsets?: Iterable<GPUBufferDynamicOffset>): undefined;
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsetsData: Uint32Array, dynamicOffsetsDataStart: GPUSize64, dynamicOffsetsDataLength: GPUSize32): undefined;
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsetsData?: Iterable<GPUBufferDynamicOffset> | Uint32Array, dynamicOffsetsDataStart?: GPUSize64, dynamicOffsetsDataLength?: GPUSize32): undefined {
        setBindGroup(this[inner], index, bindGroup, dynamicOffsetsData, dynamicOffsetsDataStart, dynamicOffsetsDataLength);
    }

    setImmediates(rangeOffset: GPUSize32, data: GPUAllowSharedBufferSource, dataOffset?: GPUSize64, dataSize?: GPUSize64): undefined {
        // From the spec:
        // > dataOffset: Offset into data to begin writing from. Given in elements if data is a TypedArray and bytes otherwise.
        // > dataSize: Size of content to write from data. Given in elements if data is a TypedArray and bytes otherwise.
        // https://www.w3.org/TR/webgpu/#dom-gpubindingcommandsmixin-setimmediates
        let elementSize = 1;
        if (isTypedArray(data)) {
            elementSize = data.BYTES_PER_ELEMENT;
        }
        this[inner].setImmediates(
            rangeOffset,
            convertBufferToUint8Array(data),
            dataOffset === undefined ? undefined : numToBigInt(dataOffset) * BigInt(elementSize),
            dataSize === undefined ? undefined : numToBigInt(dataSize) * BigInt(elementSize)
        );
    }
}

export class GPURenderPassEncoder implements globalThis.GPURenderPassEncoder {
    [inner]: gfx.GpuRenderPassEncoder;

    constructor(k: symbol, i: gfx.GpuRenderPassEncoder) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    get __brand(): 'GPURenderPassEncoder' {
        return "GPURenderPassEncoder";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
    setViewport(x: number, y: number, width: number, height: number, minDepth: number, maxDepth: number): undefined {
        this[inner].setViewport(x, y, width, height, minDepth, maxDepth);
    }
    setScissorRect(x: GPUIntegerCoordinate, y: GPUIntegerCoordinate, width: GPUIntegerCoordinate, height: GPUIntegerCoordinate): undefined {
        this[inner].setScissorRect(x, y, width, height);
    }
    setBlendConstant(color: GPUColor): undefined {
        this[inner].setBlendConstant(convertColorWebToWasi(color));
    }
    setStencilReference(reference: GPUStencilValue): undefined {
        this[inner].setStencilReference(reference);
    }
    beginOcclusionQuery(queryIndex: GPUSize32): undefined {
        this[inner].beginOcclusionQuery(queryIndex);
    }
    endOcclusionQuery(): undefined {
        this[inner].endOcclusionQuery();
    }
    executeBundles(bundles: Iterable<GPURenderBundle>): undefined {
        this[inner].executeBundles(Array.from(bundles).map(bundle => bundle[inner]));
    }
    end(): undefined {
        this[inner].end();
    }
    pushDebugGroup(groupLabel: string): undefined {
        this[inner].pushDebugGroup(groupLabel);
    }
    popDebugGroup(): undefined {
        this[inner].popDebugGroup();
    }
    insertDebugMarker(markerLabel: string): undefined {
        this[inner].insertDebugMarker(markerLabel);
    }
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsets?: Iterable<GPUBufferDynamicOffset>): undefined;
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsetsData: Uint32Array, dynamicOffsetsDataStart: GPUSize64, dynamicOffsetsDataLength: GPUSize32): undefined;
    setBindGroup(index: GPUIndex32, bindGroup: GPUBindGroup | null | undefined, dynamicOffsetsData?: Iterable<GPUBufferDynamicOffset> | Uint32Array, dynamicOffsetsDataStart?: GPUSize64, dynamicOffsetsDataLength?: GPUSize32): undefined {
        setBindGroup(this[inner], index, bindGroup, dynamicOffsetsData, dynamicOffsetsDataStart, dynamicOffsetsDataLength);
    }
    setImmediates(rangeOffset: GPUSize32, data: GPUAllowSharedBufferSource, dataOffset?: GPUSize64, dataSize?: GPUSize64): undefined {
        // From the spec:
        // > dataOffset: Offset into data to begin writing from. Given in elements if data is a TypedArray and bytes otherwise.
        // > dataSize: Size of content to write from data. Given in elements if data is a TypedArray and bytes otherwise.
        // https://www.w3.org/TR/webgpu/#dom-gpubindingcommandsmixin-setimmediates
        let elementSize = 1;
        if (isTypedArray(data)) {
            elementSize = data.BYTES_PER_ELEMENT;
        }
        this[inner].setImmediates(
            rangeOffset,
            convertBufferToUint8Array(data),
            dataOffset === undefined ? undefined : numToBigInt(dataOffset) * BigInt(elementSize),
            dataSize === undefined ? undefined : numToBigInt(dataSize) * BigInt(elementSize)
        );
    }
    setPipeline(pipeline: GPURenderPipeline): undefined {
        this[inner].setPipeline(pipeline[inner]);
    }
    setIndexBuffer(buffer: GPUBuffer, indexFormat: GPUIndexFormat, offset?: GPUSize64, size?: GPUSize64): undefined {
        this[inner].setIndexBuffer(
            buffer[inner],
            indexFormat,
            numToBigIntOptional(offset),
            numToBigIntOptional(size),
        );
    }
    setVertexBuffer(slot: GPUIndex32, buffer: GPUBuffer | null, offset?: GPUSize64, size?: GPUSize64): undefined {
        let gfxBuffer: gfx.GpuBuffer | undefined;
        if (buffer)
            gfxBuffer = buffer[inner];
        this[inner].setVertexBuffer(
            slot,
            gfxBuffer,
            numToBigIntOptional(offset),
            numToBigIntOptional(size)
        );
    }
    draw(vertexCount: GPUSize32, instanceCount?: GPUSize32, firstVertex?: GPUSize32, firstInstance?: GPUSize32): undefined {
        this[inner].draw(vertexCount, instanceCount, firstVertex, firstInstance);
    }
    drawIndexed(indexCount: GPUSize32, instanceCount?: GPUSize32, firstIndex?: GPUSize32, baseVertex?: GPUSignedOffset32, firstInstance?: GPUSize32): undefined {
        this[inner].drawIndexed(indexCount, instanceCount, firstIndex, baseVertex, firstInstance);
    }
    drawIndirect(indirectBuffer: GPUBuffer, indirectOffset: GPUSize64): undefined {
        this[inner].drawIndirect(indirectBuffer[inner], numToBigInt(indirectOffset));
    }
    drawIndexedIndirect(indirectBuffer: GPUBuffer, indirectOffset: GPUSize64): undefined {
        this[inner].drawIndexedIndirect(indirectBuffer[inner], numToBigInt(indirectOffset));
    }
}

export class GPUQuerySet implements globalThis.GPUQuerySet {
    [inner]: gfx.GpuQuerySet;

    constructor(k: symbol, i: gfx.GpuQuerySet) {
        privateConstructorCalled(k);
        this[inner] = i;
    }
    destroy(): undefined {
        this[inner].destroy();
    }
    get __brand(): 'GPUQuerySet' {
        return "GPUQuerySet";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }

    get type(): GPUQueryType {
        return this[inner].type();
    }
    get count(): number {
        return this[inner].count();
    }
}

export class GPUCommandBuffer implements globalThis.GPUCommandBuffer {
    [inner]: gfx.GpuCommandBuffer;

    constructor(k: symbol, i: gfx.GpuCommandBuffer) {
        privateConstructorCalled(k);
        this[inner] = i;
    }

    get __brand(): 'GPUCommandBuffer' {
        return "GPUCommandBuffer";
    }
    get label(): string {
        return this[inner].label();
    }
    set label(value: string) {
        this[inner].setLabel(value);
    }
}

export function getGpu() {
    return new GPU(key, gfx.getGpu());
}

// constants
export const GPUBufferUsage = {
    MAP_READ: 0x0001,
    MAP_WRITE: 0x0002,
    COPY_SRC: 0x0004,
    COPY_DST: 0x0008,
    INDEX: 0x0010,
    VERTEX: 0x0020,
    UNIFORM: 0x0040,
    STORAGE: 0x0080,
    INDIRECT: 0x0100,
    QUERY_RESOLVE: 0x0200,
};

export const GPUMapMode = {
    READ: 0x0001,
    WRITE: 0x0002,
};

export const GPUTextureUsage = {
    COPY_SRC: 0x01,
    COPY_DST: 0x02,
    TEXTURE_BINDING: 0x04,
    STORAGE_BINDING: 0x08,
    RENDER_ATTACHMENT: 0x10,
    TRANSIENT_ATTACHMENT: 0x20,
};

export const GPUShaderStage = {
    VERTEX: 0x1,
    FRAGMENT: 0x2,
    COMPUTE: 0x4,
};

export const GPUColorWrite = {
    RED: 0x1,
    GREEN: 0x2,
    BLUE: 0x4,
    ALPHA: 0x8,
    ALL: 0xF,
};
