const menus = document.querySelectorAll(".menu");

menus.forEach(menu => {
    const button = menu.querySelector(".menu-button");

    button.addEventListener("click", event => {
        event.stopPropagation();

        menus.forEach(other => {
            if (other !== menu) {
                other.classList.remove("open");
            }
        });

        menu.classList.toggle("open");
    });
});

document.addEventListener("click", () => {
    menus.forEach(menu => {
        menu.classList.remove("open");
    });
});

const snowLayer = document.querySelector(".snow-layer");
const snowflakes = ["❄", "❅", "❆", "•"];
let snowStarted = false;
let typedSequence = "";

function startSnow() {
    if (snowStarted) {
        return;
    }

    snowStarted = true;
    document.body.classList.add("dark-mode");
    const textarea = document.querySelector(".notepad textarea");
    const textareaStyle = getComputedStyle(textarea);
    const textareaRect = textarea.getBoundingClientRect();
    const lineHeight = parseFloat(textareaStyle.lineHeight);
    const paddingTop = parseFloat(textareaStyle.paddingTop);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    context.font = textareaStyle.font;
    const textLines = textarea.value
        .split("\n")
        .map((text, index) => ({ text: text.trim(), index }))
        .filter(line => line.text.length > 0);

    let flakeIndex = 0;

    const addSnowflake = (delay = 0) => {
        const flake = document.createElement("span");
        flake.className = "snowflake";
        flake.textContent = snowflakes[flakeIndex % snowflakes.length];
        const randomX = Math.random() * window.innerWidth;
        const line = textLines.find(textLine => {
            const lineWidth = context.measureText(textLine.text).width;
            const lineStart = textareaRect.left + textareaRect.width / 2 - lineWidth / 2;
            return randomX >= lineStart && randomX <= lineStart + lineWidth;
        });
        const settleY = line
            ? textareaRect.top + paddingTop + line.index * lineHeight
            : window.innerHeight + 40;

        flake.style.left = `${randomX}px`;
        flake.style.setProperty("--start-x", "0px");
        flake.style.setProperty("--drift", "0px");
        flake.style.setProperty(
            "--settle-y",
            `${settleY}px`
        );
        flake.style.fontSize = `${Math.random() * 10 + 8}px`;
        flake.style.opacity = `${Math.random() * 0.6 + 0.4}`;
        flake.style.animationDuration = `${Math.random() * 8 + 7}s`;
        flake.style.animationDelay = delay
            ? `${Math.random() * -15}s`
            : "0s";
        snowLayer.appendChild(flake);
        flakeIndex += 1;
    };

    for (let index = 0; index < 220; index += 1) {
        addSnowflake(-1);
    }

    setInterval(() => {
        addSnowflake();
    }, 150);
}

const today = new Date();
const month = today.getMonth();
const day = today.getDate();

const candyColors = [
    "brown",
    "cyan",
    "pink",
    "orange",
    "blue",
    "purple",
    "red",
    "yellow",
    "green",
];

function spawnCandies(pumpkin) {
    const rect = pumpkin.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    for (let index = 0; index < 3; index += 1) {
        const candy = document.createElement("img");
        const color = candyColors[Math.floor(Math.random() * candyColors.length)];

        candy.className = "halloween-candy";
        candy.src = `./assets/halloween/candy_${color}.png`;
        candy.alt = "";
        candy.setAttribute("aria-hidden", "true");
        candy.style.left = `${originX - 18}px`;
        candy.style.top = `${originY - 18}px`;
        candy.style.setProperty(
            "--candy-x",
            `${(Math.random() * 160 - 120).toFixed(1)}px`
        );
        candy.style.setProperty(
            "--candy-y",
            `${(-80 - Math.random() * 100).toFixed(1)}px`
        );
        candy.style.setProperty(
            "--candy-rot",
            `${(Math.random() * 360 - 180).toFixed(1)}deg`
        );

        candy.addEventListener("animationend", () => {
            candy.remove();
        });

        document.body.appendChild(candy);
    }
}

if (month === 9 && (day === 30 || day === 31)) {
    const pumpkin = document.querySelector(".halloween-pumpkin");

    if (pumpkin) {
        pumpkin.hidden = false;

        const releaseCandies = event => {
            event.stopPropagation();
            spawnCandies(pumpkin);
        };

        pumpkin.addEventListener("click", releaseCandies);
        pumpkin.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                releaseCandies(event);
            }
        });
    }
}

if (month === 11) {
    startSnow();
}

const isSnowGolemSeason =
    (month === 11 && day >= 20) ||
    (month === 0 && day <= 10);

function multiplyMatrices(a, b) {
    const result = new Float32Array(16);

    for (let column = 0; column < 4; column += 1) {
        for (let row = 0; row < 4; row += 1) {
            let sum = 0;

            for (let k = 0; k < 4; k += 1) {
                sum += a[k * 4 + row] * b[column * 4 + k];
            }

            result[column * 4 + row] = sum;
        }
    }

    return result;
}

function nodeMatrix(node) {
    if (node.matrix) {
        return new Float32Array(node.matrix);
    }

    const [tx, ty, tz] = node.translation || [0, 0, 0];
    const [x, y, z, w] = node.rotation || [0, 0, 0, 1];
    const [sx, sy, sz] = node.scale || [1, 1, 1];
    const x2 = x + x;
    const y2 = y + y;
    const z2 = z + z;
    const xx = x * x2;
    const xy = x * y2;
    const xz = x * z2;
    const yy = y * y2;
    const yz = y * z2;
    const zz = z * z2;
    const wx = w * x2;
    const wy = w * y2;
    const wz = w * z2;

    return new Float32Array([
        (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
        (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
        (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
        tx, ty, tz, 1,
    ]);
}

function rotationX(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);

    return new Float32Array([
        1, 0, 0, 0,
        0, c, s, 0,
        0, -s, c, 0,
        0, 0, 0, 1,
    ]);
}

function rotationY(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);

    return new Float32Array([
        c, 0, -s, 0,
        0, 1, 0, 0,
        s, 0, c, 0,
        0, 0, 0, 1,
    ]);
}

function translationMatrix(x, y, z) {
    return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        x, y, z, 1,
    ]);
}

function orthographic(left, right, bottom, top, near, far) {
    return new Float32Array([
        2 / (right - left), 0, 0, 0,
        0, 2 / (top - bottom), 0, 0,
        0, 0, -2 / (far - near), 0,
        -(right + left) / (right - left),
        -(top + bottom) / (top - bottom),
        -(far + near) / (far - near),
        1,
    ]);
}

function readAccessor(gltf, binary, accessorIndex) {
    const accessor = gltf.accessors[accessorIndex];
    const view = gltf.bufferViews[accessor.bufferView];
    const componentCount = {
        SCALAR: 1,
        VEC2: 2,
        VEC3: 3,
        VEC4: 4,
    }[accessor.type];
    const componentInfo = {
        5120: { size: 1, read: "getInt8" },
        5121: { size: 1, read: "getUint8" },
        5122: { size: 2, read: "getInt16" },
        5123: { size: 2, read: "getUint16" },
        5125: { size: 4, read: "getUint32" },
        5126: { size: 4, read: "getFloat32" },
    }[accessor.componentType];
    const start = (view.byteOffset || 0) + (accessor.byteOffset || 0);
    const stride = view.byteStride || componentInfo.size * componentCount;
    const dataView = new DataView(binary.buffer, binary.byteOffset, binary.byteLength);
    const ArrayType = accessor.componentType === 5126
        ? Float32Array
        : accessor.componentType === 5125
            ? Uint32Array
            : accessor.componentType === 5123
                ? Uint16Array
                : accessor.componentType === 5122
                    ? Int16Array
                    : accessor.componentType === 5120
                        ? Int8Array
                        : Uint8Array;
    const values = new ArrayType(accessor.count * componentCount);

    for (let index = 0; index < accessor.count; index += 1) {
        for (let component = 0; component < componentCount; component += 1) {
            const offset = start + index * stride + component * componentInfo.size;
            values[index * componentCount + component] = dataView[componentInfo.read](offset, true);
        }
    }

    return {
        values,
        componentType: accessor.componentType,
        componentCount,
        min: accessor.min,
        max: accessor.max,
    };
}

function parseGlb(buffer) {
    const view = new DataView(buffer);
    let offset = 12;
    let json = null;
    let binary = null;

    while (offset < buffer.byteLength) {
        const chunkLength = view.getUint32(offset, true);
        const chunkType = view.getUint32(offset + 4, true);
        const chunk = new Uint8Array(buffer, offset + 8, chunkLength);

        if (chunkType === 0x4e4f534a) {
            json = JSON.parse(new TextDecoder().decode(chunk));
        } else if (chunkType === 0x004e4942) {
            binary = chunk;
        }

        offset += 8 + chunkLength;
    }

    return { json, binary };
}

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
    }

    return shader;
}

function loadImage(bytes, mimeType) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const url = URL.createObjectURL(new Blob([bytes], { type: mimeType || "image/png" }));

        image.onload = () => {
            URL.revokeObjectURL(url);
            resolve(image);
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Failed to load snow golem texture"));
        };
        image.src = url;
    });
}

async function showSnowGolem() {
    const canvas = document.querySelector(".snow-golem");

    if (!canvas) {
        return;
    }

    const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
    });

    if (!gl) {
        return;
    }

    try {
        const response = await fetch("./assets/snow/snow_golem.glb");

        if (!response.ok) {
            return;
        }

        const { json: gltf, binary } = parseGlb(await response.arrayBuffer());
        const vertexShader = compileShader(gl, gl.VERTEX_SHADER, `
            attribute vec3 aPosition;
            attribute vec3 aNormal;
            attribute vec2 aTexCoord;
            uniform mat4 uModel;
            uniform mat4 uViewProjection;
            varying vec2 vTexCoord;
            varying vec3 vNormal;

            void main() {
                vTexCoord = aTexCoord;
                vNormal = mat3(uModel) * aNormal;
                gl_Position = uViewProjection * uModel * vec4(aPosition, 1.0);
            }
        `);
        const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, `
            precision mediump float;

            uniform sampler2D uTexture;
            varying vec2 vTexCoord;
            varying vec3 vNormal;

            void main() {
                vec4 color = texture2D(uTexture, vTexCoord);

                if (color.a < 0.05) {
                    discard;
                }

                vec3 normal = normalize(vNormal);
                float shade = 0.8;

                if (normal.y > 0.5) {
                    shade = 1.0;
                } else if (normal.y < -0.5) {
                    shade = 0.5;
                } else if (abs(normal.x) > abs(normal.z)) {
                    shade = 0.62;
                }

                gl_FragColor = vec4(color.rgb * shade, color.a);
            }
        `);
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }

        gl.useProgram(program);

        const locations = {
            position: gl.getAttribLocation(program, "aPosition"),
            normal: gl.getAttribLocation(program, "aNormal"),
            texCoord: gl.getAttribLocation(program, "aTexCoord"),
            model: gl.getUniformLocation(program, "uModel"),
            viewProjection: gl.getUniformLocation(program, "uViewProjection"),
            texture: gl.getUniformLocation(program, "uTexture"),
        };

        const draws = [];
        const positions = [];

        const createBuffer = (data, target) => {
            const buffer = gl.createBuffer();
            gl.bindBuffer(target, buffer);
            gl.bufferData(target, data, gl.STATIC_DRAW);
            return buffer;
        };

        const transformPoint = (matrix, x, y, z) => [
            matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
            matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
            matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
        ];

        const visit = (nodeIndex, parentMatrix) => {
            const node = gltf.nodes[nodeIndex];
            const matrix = multiplyMatrices(parentMatrix, nodeMatrix(node));

            if (node.mesh !== undefined) {
                gltf.meshes[node.mesh].primitives.forEach(primitive => {
                    const position = readAccessor(gltf, binary, primitive.attributes.POSITION);
                    const normal = readAccessor(gltf, binary, primitive.attributes.NORMAL);
                    const texCoord = readAccessor(gltf, binary, primitive.attributes.TEXCOORD_0);
                    const indices = primitive.indices !== undefined
                        ? readAccessor(gltf, binary, primitive.indices)
                        : null;

                    for (let index = 0; index < position.values.length; index += 3) {
                        positions.push(transformPoint(
                            matrix,
                            position.values[index],
                            position.values[index + 1],
                            position.values[index + 2]
                        ));
                    }

                    draws.push({
                        nodeIndex,
                        matrix,
                        position: createBuffer(position.values, gl.ARRAY_BUFFER),
                        normal: createBuffer(normal.values, gl.ARRAY_BUFFER),
                        texCoord: createBuffer(texCoord.values, gl.ARRAY_BUFFER),
                        indices: indices ? createBuffer(indices.values, gl.ELEMENT_ARRAY_BUFFER) : null,
                        indexType: indices ? indices.componentType : null,
                        count: indices ? indices.values.length : position.values.length / 3,
                        mode: primitive.mode === undefined ? gl.TRIANGLES : primitive.mode,
                    });
                });
            }

            (node.children || []).forEach(child => visit(child, matrix));
        };

        const identity = new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1,
        ]);
        const scene = gltf.scenes[gltf.scene || 0];
        scene.nodes.forEach(nodeIndex => visit(nodeIndex, identity));

        const min = [Infinity, Infinity, Infinity];
        const max = [-Infinity, -Infinity, -Infinity];

        positions.forEach(point => {
            for (let axis = 0; axis < 3; axis += 1) {
                min[axis] = Math.min(min[axis], point[axis]);
                max[axis] = Math.max(max[axis], point[axis]);
            }
        });

        const center = [
            (min[0] + max[0]) / 2,
            (min[1] + max[1]) / 2,
            (min[2] + max[2]) / 2,
        ];
        let radius = 0;

        positions.forEach(point => {
            radius = Math.max(radius, Math.hypot(
                point[0] - center[0],
                point[1] - center[1],
                point[2] - center[2]
            ));
        });

        radius *= 1.06;

        const imageInfo = gltf.images[gltf.textures[0].source];
        const imageView = gltf.bufferViews[imageInfo.bufferView];
        const imageBytes = binary.slice(
            imageView.byteOffset || 0,
            (imageView.byteOffset || 0) + imageView.byteLength
        );
        const image = await loadImage(imageBytes, imageInfo.mimeType);
        const texture = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        if (draws.some(draw => draw.indexType === 5125)) {
            gl.getExtension("OES_element_index_uint");
        }

        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.clearColor(0, 0, 0, 0);
        gl.uniform1i(locations.texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);

        const loadPumpkinImage = source => new Promise((resolve, reject) => {
            const pumpkinImage = new Image();

            pumpkinImage.onload = () => resolve(pumpkinImage);
            pumpkinImage.onerror = () => reject(new Error(`Failed to load ${source}`));
            pumpkinImage.src = source;
        });

        let pumpkinTexture = null;
        let pumpkinDraw = null;
        let pumpkinEquipped = true;
        let droppedPumpkinGeometry = null;
        let latestPumpkinPose = null;
        let droppedPumpkin = null;

        const droppedCanvas = document.querySelector(".snow-golem-dropped-pumpkin");
        const droppedGl = droppedCanvas
            ? droppedCanvas.getContext("webgl", {
                alpha: true,
                antialias: true,
                premultipliedAlpha: false,
                preserveDrawingBuffer: true,
            })
            : null;

        const createDroppedPumpkinRenderer = () => {
            if (!droppedGl || !droppedPumpkinGeometry || !pumpkinTexture) {
                return null;
            }

            const vertexShader = compileShader(droppedGl, droppedGl.VERTEX_SHADER, `
                attribute vec3 aPosition;
                attribute vec3 aNormal;
                attribute vec2 aTexCoord;
                uniform mat4 uModel;
                uniform mat4 uViewProjection;
                varying vec2 vTexCoord;
                varying vec3 vNormal;

                void main() {
                    vTexCoord = aTexCoord;
                    vNormal = mat3(uModel) * aNormal;
                    gl_Position = uViewProjection * uModel * vec4(aPosition, 1.0);
                }
            `);
            const fragmentShader = compileShader(droppedGl, droppedGl.FRAGMENT_SHADER, `
                precision mediump float;

                uniform sampler2D uTexture;
                varying vec2 vTexCoord;
                varying vec3 vNormal;

                void main() {
                    vec4 color = texture2D(uTexture, vTexCoord);

                    if (color.a < 0.05) {
                        discard;
                    }

                    vec3 normal = normalize(vNormal);
                    float shade = 0.8;

                    if (normal.y > 0.5) {
                        shade = 1.0;
                    } else if (normal.y < -0.5) {
                        shade = 0.5;
                    } else if (abs(normal.x) > abs(normal.z)) {
                        shade = 0.62;
                    }

                    gl_FragColor = vec4(color.rgb * shade, color.a);
                }
            `);
            const program = droppedGl.createProgram();
            droppedGl.attachShader(program, vertexShader);
            droppedGl.attachShader(program, fragmentShader);
            droppedGl.linkProgram(program);

            if (!droppedGl.getProgramParameter(program, droppedGl.LINK_STATUS)) {
                throw new Error(droppedGl.getProgramInfoLog(program));
            }

            droppedGl.useProgram(program);

            const locations = {
                position: droppedGl.getAttribLocation(program, "aPosition"),
                normal: droppedGl.getAttribLocation(program, "aNormal"),
                texCoord: droppedGl.getAttribLocation(program, "aTexCoord"),
                model: droppedGl.getUniformLocation(program, "uModel"),
                viewProjection: droppedGl.getUniformLocation(program, "uViewProjection"),
                texture: droppedGl.getUniformLocation(program, "uTexture"),
            };
            const buffer = (data, target) => {
                const result = droppedGl.createBuffer();
                droppedGl.bindBuffer(target, result);
                droppedGl.bufferData(target, data, droppedGl.STATIC_DRAW);
                return result;
            };
            const geometry = {
                position: buffer(new Float32Array(droppedPumpkinGeometry.positions), droppedGl.ARRAY_BUFFER),
                normal: buffer(new Float32Array(droppedPumpkinGeometry.normals), droppedGl.ARRAY_BUFFER),
                texCoord: buffer(new Float32Array(droppedPumpkinGeometry.texCoords), droppedGl.ARRAY_BUFFER),
                indices: buffer(new Uint16Array(droppedPumpkinGeometry.indices), droppedGl.ELEMENT_ARRAY_BUFFER),
                count: droppedPumpkinGeometry.indices.length,
            };

            return new Promise((resolve, reject) => {
                Promise.all([
                    loadPumpkinImage("./assets/halloween/carved_pumpkin.png"),
                    loadPumpkinImage("./assets/halloween/pumpkin_side.png"),
                    loadPumpkinImage("./assets/halloween/pumpkin_top.png"),
                ]).then(([carvedPumpkin, pumpkinSide, pumpkinTop]) => {
                    const atlas = document.createElement("canvas");
                    atlas.width = 48;
                    atlas.height = 16;
                    const atlasContext = atlas.getContext("2d");
                    atlasContext.imageSmoothingEnabled = false;
                    atlasContext.drawImage(carvedPumpkin, 0, 0, 16, 16);
                    atlasContext.drawImage(pumpkinSide, 16, 0, 16, 16);
                    atlasContext.drawImage(pumpkinTop, 32, 0, 16, 16);

                    const droppedTexture = droppedGl.createTexture();
                    droppedGl.bindTexture(droppedGl.TEXTURE_2D, droppedTexture);
                    droppedGl.pixelStorei(droppedGl.UNPACK_FLIP_Y_WEBGL, false);
                    droppedGl.texImage2D(droppedGl.TEXTURE_2D, 0, droppedGl.RGBA, droppedGl.RGBA, droppedGl.UNSIGNED_BYTE, atlas);
                    droppedGl.texParameteri(droppedGl.TEXTURE_2D, droppedGl.TEXTURE_MIN_FILTER, droppedGl.NEAREST);
                    droppedGl.texParameteri(droppedGl.TEXTURE_2D, droppedGl.TEXTURE_MAG_FILTER, droppedGl.NEAREST);
                    droppedGl.texParameteri(droppedGl.TEXTURE_2D, droppedGl.TEXTURE_WRAP_S, droppedGl.CLAMP_TO_EDGE);
                    droppedGl.texParameteri(droppedGl.TEXTURE_2D, droppedGl.TEXTURE_WRAP_T, droppedGl.CLAMP_TO_EDGE);
                    droppedGl.uniform1i(locations.texture, 0);
                    droppedGl.enable(droppedGl.DEPTH_TEST);
                    droppedGl.disable(droppedGl.CULL_FACE);
                    droppedGl.clearColor(0, 0, 0, 0);

                    resolve({ locations, geometry });
                }).catch(reject);
            });
        };

        let droppedRendererPromise = null;

        const transformByMatrix = (matrix, x, y, z) => {
            const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15] || 1;
            return [
                (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w,
                (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w,
                (matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]) / w,
            ];
        };

        const pumpkinVerticalExtent = (orientation, halfSize) => halfSize * (
            Math.abs(orientation[1]) +
            Math.abs(orientation[5]) +
            Math.abs(orientation[9])
        );

        const groundHeightAt = x => {
            if (trailBlockSize <= 0) {
                return 0;
            }

            const index = Math.floor(x / trailBlockSize);
            return snowBlocks.has(index) ? Math.max(2, trailBlockSize / 8) : 0;
        };

        const drawDroppedPumpkin = () => {
            if (!droppedPumpkin || !droppedPumpkin.renderer || !droppedCanvas || !droppedGl) {
                return;
            }

            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.max(1, Math.round(window.innerWidth * pixelRatio));
            const height = Math.max(1, Math.round(window.innerHeight * pixelRatio));

            if (droppedCanvas.width !== width || droppedCanvas.height !== height) {
                droppedCanvas.width = width;
                droppedCanvas.height = height;
            }

            const { locations, geometry } = droppedPumpkin.renderer;
            droppedGl.viewport(0, 0, width, height);
            droppedGl.clear(droppedGl.COLOR_BUFFER_BIT | droppedGl.DEPTH_BUFFER_BIT);

            const projection = orthographic(
                0,
                window.innerWidth,
                0,
                window.innerHeight,
                -1000,
                1000
            );
            const spin = rotationY(droppedPumpkin.spin);
            const orientation = multiplyMatrices(spin, droppedPumpkin.orientation);
            const scale = droppedPumpkin.scale;
            const scaledOrientation = new Float32Array(orientation);

            for (let index = 0; index < 12; index += 1) {
                if (index % 4 !== 3) {
                    scaledOrientation[index] *= scale;
                }
            }

            const model = multiplyMatrices(
                translationMatrix(
                    droppedPumpkin.x,
                    window.innerHeight - droppedPumpkin.y,
                    0
                ),
                scaledOrientation
            );

            droppedGl.useProgram(droppedGl.getParameter(droppedGl.CURRENT_PROGRAM));
            droppedGl.uniformMatrix4fv(locations.viewProjection, false, projection);
            droppedGl.uniformMatrix4fv(locations.model, false, model);

            const bind = (location, source, size) => {
                droppedGl.bindBuffer(droppedGl.ARRAY_BUFFER, source);
                droppedGl.enableVertexAttribArray(location);
                droppedGl.vertexAttribPointer(location, size, droppedGl.FLOAT, false, 0, 0);
            };

            bind(locations.position, geometry.position, 3);
            bind(locations.normal, geometry.normal, 3);
            bind(locations.texCoord, geometry.texCoord, 2);
            droppedGl.bindBuffer(droppedGl.ELEMENT_ARRAY_BUFFER, geometry.indices);
            droppedGl.drawElements(droppedGl.TRIANGLES, geometry.count, droppedGl.UNSIGNED_SHORT, 0);
        };

        const settleDroppedPumpkin = () => {
            const halfSize = droppedPumpkinGeometry.size * droppedPumpkin.scale / 2;
            const orientation = multiplyMatrices(rotationY(droppedPumpkin.spin), droppedPumpkin.orientation);
            const extent = pumpkinVerticalExtent(orientation, halfSize);
            const ground = window.innerHeight - groundHeightAt(droppedPumpkin.x) - extent;

            if (droppedPumpkin.y >= ground) {
                droppedPumpkin.y = ground;
                droppedPumpkin.vx = 0;
                droppedPumpkin.vy = 0;
                droppedPumpkin.vz = 0;
                droppedPumpkin.landed = true;
            }
        };

        const updateDroppedPumpkin = () => {
            if (!droppedPumpkin || droppedPumpkin.landed) {
                return;
            }

            // Item motion follows Minecraft's dropped-item gravity and drag.
            droppedPumpkin.vy += 0.04 * droppedPumpkin.pixelsPerBlock;
            droppedPumpkin.x += droppedPumpkin.vx;
            droppedPumpkin.y += droppedPumpkin.vy;
            droppedPumpkin.vx *= 0.98;
            droppedPumpkin.vy *= 0.98;
            droppedPumpkin.spin += droppedPumpkin.spinSpeed;

            const halfWidth = droppedPumpkinGeometry.size * droppedPumpkin.scale / 2;

            if (droppedPumpkin.x < halfWidth) {
                droppedPumpkin.x = halfWidth;
                droppedPumpkin.vx = Math.abs(droppedPumpkin.vx);
            } else if (droppedPumpkin.x > window.innerWidth - halfWidth) {
                droppedPumpkin.x = window.innerWidth - halfWidth;
                droppedPumpkin.vx = -Math.abs(droppedPumpkin.vx);
            }

            settleDroppedPumpkin();
        };

        const startDroppedPumpkinAnimation = () => {
            let previous = performance.now();
            let accumulator = 0;
            const tickDuration = 1 / 20;

            const frame = now => {
                if (!droppedPumpkin) {
                    return;
                }

                const delta = Math.min(Math.max((now - previous) / 1000, 0), 0.1);
                previous = now;
                accumulator += delta;

                let ticks = 0;
                while (accumulator >= tickDuration && ticks < 5) {
                    updateDroppedPumpkin();
                    accumulator -= tickDuration;
                    ticks += 1;
                }

                if (ticks >= 5) {
                    accumulator = 0;
                }

                drawDroppedPumpkin();

                if (!droppedPumpkin.landed) {
                    requestAnimationFrame(frame);
                }
            };

            requestAnimationFrame(frame);
        };

        const dropPumpkin = () => {
            if (!droppedCanvas || !droppedGl || !droppedPumpkinGeometry || !latestPumpkinPose) {
                return;
            }

            const pose = latestPumpkinPose;
            const rect = canvas.getBoundingClientRect();
            const modelCenter = transformByMatrix(
                pose.headMatrix,
                0,
                droppedPumpkinGeometry.centerY,
                0
            );
            const clip = transformByMatrix(
                pose.viewProjection,
                modelCenter[0],
                modelCenter[1],
                modelCenter[2]
            );
            const x = rect.left + (clip[0] + 1) / 2 * rect.width;
            const y = rect.top + (1 - clip[1]) / 2 * rect.height;
            const orientation = multiplyMatrices(rotationY(pose.turn), pose.headMatrix);
            orientation[12] = 0;
            orientation[13] = 0;
            orientation[14] = 0;

            const pixelsPerBlock = pose.pixelsPerBlock;
            let vx = (Math.random() * 0.2 - 0.1) * pixelsPerBlock;

            if (x < rect.width) {
                vx = Math.abs(vx) + 0.05 * pixelsPerBlock;
            } else if (x > window.innerWidth - rect.width) {
                vx = -Math.abs(vx) - 0.05 * pixelsPerBlock;
            }

            droppedPumpkin = {
                x,
                y,
                vx,
                vy: -0.2 * pixelsPerBlock,
                vz: 0,
                orientation,
                spin: 0,
                spinSpeed: (Math.random() < 0.5 ? -1 : 1) * 0.08,
                scale: pixelsPerBlock,
                pixelsPerBlock,
                landed: false,
                renderer: null,
            };

            droppedCanvas.hidden = false;

            if (!droppedRendererPromise) {
                droppedRendererPromise = createDroppedPumpkinRenderer();
            }

            droppedRendererPromise.then(renderer => {
                if (!droppedPumpkin || !renderer) {
                    return;
                }

                droppedPumpkin.renderer = renderer;

                if (reduceMotion) {
                    droppedPumpkin.landed = false;
                    settleDroppedPumpkin();
                    if (!droppedPumpkin.landed) {
                        const halfSize = droppedPumpkinGeometry.size * droppedPumpkin.scale / 2;
                        const extent = pumpkinVerticalExtent(droppedPumpkin.orientation, halfSize);
                        droppedPumpkin.y = window.innerHeight - groundHeightAt(droppedPumpkin.x) - extent;
                        droppedPumpkin.landed = true;
                    }
                    drawDroppedPumpkin();
                    return;
                }

                drawDroppedPumpkin();
                startDroppedPumpkinAnimation();
            }).catch(error => {
                console.error(error);
                droppedCanvas.hidden = true;
            });
        };

        const pointerHitsGolem = (clientX, clientY) => {
            const rect = canvas.getBoundingClientRect();

            if (
                canvas.hidden ||
                rect.width <= 0 ||
                rect.height <= 0 ||
                clientX < rect.left ||
                clientX >= rect.right ||
                clientY < rect.top ||
                clientY >= rect.bottom
            ) {
                return false;
            }

            const x = Math.floor((clientX - rect.left) / rect.width * canvas.width);
            const y = Math.floor((rect.bottom - clientY) / rect.height * canvas.height);
            const pixel = new Uint8Array(4);

            gl.readPixels(
                Math.min(Math.max(x, 0), canvas.width - 1),
                Math.min(Math.max(y, 0), canvas.height - 1),
                1,
                1,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                pixel
            );

            return pixel[3] > 10;
        };

        // The source image is 16 by 16 pixels, so enlarge it with crisp pixels.
        const shearsCursorScale = 3;
        const shearsImage = new Image();

        shearsImage.onload = () => {
            const cursorCanvas = document.createElement("canvas");
            cursorCanvas.width = shearsImage.naturalWidth * shearsCursorScale;
            cursorCanvas.height = shearsImage.naturalHeight * shearsCursorScale;
            const cursorContext = cursorCanvas.getContext("2d");
            cursorContext.imageSmoothingEnabled = false;
            cursorContext.drawImage(shearsImage, 0, 0, cursorCanvas.width, cursorCanvas.height);

            const hotspot = 2 * shearsCursorScale;
            document.body.style.setProperty(
                "--shears-cursor",
                `url("${cursorCanvas.toDataURL("image/png")}") ${hotspot} ${hotspot}, auto`
            );
        };
        shearsImage.src = "./assets/snow/shears.png";

        const updateShearsCursor = (clientX, clientY, inside) => {
            const showShears = inside && pumpkinEquipped && pointerHitsGolem(clientX, clientY);
            document.body.classList.toggle("shears-cursor", showShears);
        };

        window.addEventListener("pointermove", event => {
            updateShearsCursor(event.clientX, event.clientY, event.pointerType !== "touch");
        });

        document.addEventListener("pointerleave", () => {
            document.body.classList.remove("shears-cursor");
        });

        document.addEventListener("click", event => {
            if (!pumpkinEquipped || !pointerHitsGolem(event.clientX, event.clientY)) {
                return;
            }

            pumpkinEquipped = false;
            document.body.classList.remove("shears-cursor");
            dropPumpkin();

            if (reduceMotion) {
                requestAnimationFrame(render);
            }
        });

        try {
            const [carvedPumpkin, pumpkinSide, pumpkinTop] = await Promise.all([
                loadPumpkinImage("./assets/halloween/carved_pumpkin.png"),
                loadPumpkinImage("./assets/halloween/pumpkin_side.png"),
                loadPumpkinImage("./assets/halloween/pumpkin_top.png"),
            ]);
            const atlas = document.createElement("canvas");
            atlas.width = 48;
            atlas.height = 16;
            const atlasContext = atlas.getContext("2d");
            atlasContext.imageSmoothingEnabled = false;
            atlasContext.drawImage(carvedPumpkin, 0, 0, 16, 16);
            atlasContext.drawImage(pumpkinSide, 16, 0, 16, 16);
            atlasContext.drawImage(pumpkinTop, 32, 0, 16, 16);

            pumpkinTexture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, pumpkinTexture);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.bindTexture(gl.TEXTURE_2D, texture);

            // The middle body is 9 pixels on each side. The pumpkin is 1 pixel
            // larger, so it is 10 pixels on each side, and rests on that body.
            const middleBodySize = 9 / 16;
            const pumpkinSize = middleBodySize + 1 / 16;
            const pumpkinHalf = pumpkinSize / 2;
            const pumpkinMinY = 1.28125;
            const pumpkinMaxY = pumpkinMinY + pumpkinSize;
            const insetU = 0.5 / atlas.width;
            const insetV = 0.5 / atlas.height;
            const tileUv = tile => {
                const left = tile / 3 + insetU;
                const right = (tile + 1) / 3 - insetU;
                return {
                    left,
                    right,
                    top: insetV,
                    bottom: 1 - insetV,
                };
            };
            const carvedUv = tileUv(0);
            const sideUv = tileUv(1);
            const topUv = tileUv(2);
            const pumpkinPositions = [];
            const pumpkinNormals = [];
            const pumpkinTexCoords = [];
            const pumpkinIndices = [];

            // Each corner lists its position, followed by horizontal and vertical
            // texture placement. Texture coordinates follow the head's own faces.
            const addPumpkinFace = (normal, uv, corners) => {
                const base = pumpkinPositions.length / 3;

                corners.forEach(([x, y, z, horizontal, vertical]) => {
                    pumpkinPositions.push(x, y, z);
                    pumpkinNormals.push(...normal);
                    pumpkinTexCoords.push(
                        horizontal === 0 ? uv.left : uv.right,
                        vertical === 0 ? uv.top : uv.bottom
                    );
                });

                pumpkinIndices.push(base, base + 1, base + 2, base, base + 2, base + 3);
            };

            const h = pumpkinHalf;

            // Front of the head faces -Z and shows the carved face.
            addPumpkinFace([0, 0, -1], carvedUv, [
                [h, pumpkinMaxY, -h, 0, 0],
                [h, pumpkinMinY, -h, 0, 1],
                [-h, pumpkinMinY, -h, 1, 1],
                [-h, pumpkinMaxY, -h, 1, 0],
            ]);
            addPumpkinFace([0, 0, 1], sideUv, [
                [-h, pumpkinMaxY, h, 0, 0],
                [-h, pumpkinMinY, h, 0, 1],
                [h, pumpkinMinY, h, 1, 1],
                [h, pumpkinMaxY, h, 1, 0],
            ]);
            addPumpkinFace([1, 0, 0], sideUv, [
                [h, pumpkinMaxY, h, 0, 0],
                [h, pumpkinMinY, h, 0, 1],
                [h, pumpkinMinY, -h, 1, 1],
                [h, pumpkinMaxY, -h, 1, 0],
            ]);
            addPumpkinFace([-1, 0, 0], sideUv, [
                [-h, pumpkinMaxY, -h, 0, 0],
                [-h, pumpkinMinY, -h, 0, 1],
                [-h, pumpkinMinY, h, 1, 1],
                [-h, pumpkinMaxY, h, 1, 0],
            ]);
            addPumpkinFace([0, 1, 0], topUv, [
                [-h, pumpkinMaxY, h, 0, 0],
                [-h, pumpkinMaxY, -h, 0, 1],
                [h, pumpkinMaxY, -h, 1, 1],
                [h, pumpkinMaxY, h, 1, 0],
            ]);
            addPumpkinFace([0, -1, 0], sideUv, [
                [-h, pumpkinMinY, h, 0, 0],
                [h, pumpkinMinY, h, 1, 0],
                [h, pumpkinMinY, -h, 1, 1],
                [-h, pumpkinMinY, -h, 0, 1],
            ]);

            pumpkinDraw = {
                position: createBuffer(new Float32Array(pumpkinPositions), gl.ARRAY_BUFFER),
                normal: createBuffer(new Float32Array(pumpkinNormals), gl.ARRAY_BUFFER),
                texCoord: createBuffer(new Float32Array(pumpkinTexCoords), gl.ARRAY_BUFFER),
                indices: createBuffer(new Uint16Array(pumpkinIndices), gl.ELEMENT_ARRAY_BUFFER),
                count: pumpkinIndices.length,
            };

            const pumpkinCenterY = (pumpkinMinY + pumpkinMaxY) / 2;
            droppedPumpkinGeometry = {
                size: pumpkinSize,
                centerY: pumpkinCenterY,
                positions: pumpkinPositions.map((value, index) =>
                    index % 3 === 1 ? value - pumpkinCenterY : value
                ),
                normals: pumpkinNormals,
                texCoords: pumpkinTexCoords,
                indices: pumpkinIndices,
            };
        } catch (error) {
            console.error(error);
            pumpkinTexture = null;
            pumpkinDraw = null;
        }

        canvas.hidden = false;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startTime = performance.now();
        const tilt = 0;
        const walkSpeed = 80;
        const towardScreen = 15;
        const tickDuration = 1 / 20;
        let walkX = 0;
        let direction = 1;
        let lastFrame = startTime;
        let tickAccumulator = 0;
        let tickCount = 0;

        // Angles use the same rotation as the displayed model, in degrees.
        const facingForDirection = moveDirection => moveDirection > 0
            ? -90 - towardScreen
            : 90 + towardScreen;

        let rotationYaw = facingForDirection(direction);
        let rotationYawHead = rotationYaw;
        let renderYawOffset = rotationYaw;
        let prevRotationYawHead = rotationYawHead;
        let prevRenderYawOffset = renderYawOffset;

        let wandering = false;
        let wanderTarget = 0;
        let lookIdle = false;
        let idleTime = 0;
        let lookTargetYaw = rotationYawHead;
        let lookTargetPitch = 0;
        let isLooking = false;
        let rotationPitch = 0;

        let watchingPointer = false;
        let watchTime = 0;
        let pointerX = 0;
        let pointerY = 0;
        let pointerInside = false;

        const trackPointer = event => {
            if (event.pointerType === "touch" && event.type === "pointerup") {
                pointerInside = false;
                return;
            }

            pointerX = event.clientX;
            pointerY = event.clientY;
            pointerInside = true;
        };

        window.addEventListener("pointermove", trackPointer);
        window.addEventListener("pointerdown", trackPointer);
        document.addEventListener("pointerleave", () => {
            pointerInside = false;
        });

        let bodyRotationTickCounter = 0;
        let prevBodyYawHead = rotationYawHead;

        const headNodeIndex = gltf.nodes.findIndex((node, index) =>
            node.name === "head" && Array.isArray(node.children)
        );
        const nodeWorldMatrices = new Map();

        const wrapDegrees = angle => {
            let wrapped = angle % 360;

            if (wrapped >= 180) {
                wrapped -= 360;
            }

            if (wrapped < -180) {
                wrapped += 360;
            }

            return wrapped;
        };

        const updateRotation = (current, target, maxIncrease) => {
            let difference = wrapDegrees(target - current);

            if (difference > maxIncrease) {
                difference = maxIncrease;
            }

            if (difference < -maxIncrease) {
                difference = -maxIncrease;
            }

            return current + difference;
        };

        const computeAngleWithBound = (reference, angle, maxDifference) => {
            let difference = wrapDegrees(reference - angle);

            if (difference < -maxDifference) {
                difference = -maxDifference;
            }

            if (difference >= maxDifference) {
                difference = maxDifference;
            }

            return reference - difference;
        };

        const updateHeadMatrices = (relativeHeadYaw, headPitch) => {
            const visitNode = (nodeIndex, parentMatrix) => {
                const node = gltf.nodes[nodeIndex];
                let local = nodeMatrix(node);

                if (nodeIndex === headNodeIndex) {
                    local = multiplyMatrices(
                        local,
                        multiplyMatrices(rotationY(relativeHeadYaw), rotationX(headPitch))
                    );
                }

                const matrix = multiplyMatrices(parentMatrix, local);
                nodeWorldMatrices.set(nodeIndex, matrix);
                (node.children || []).forEach(child => visitNode(child, matrix));
            };

            scene.nodes.forEach(nodeIndex => visitNode(nodeIndex, identity));
            draws.forEach(draw => {
                draw.matrix = nodeWorldMatrices.get(draw.nodeIndex);
            });
        };

        const pointerDistanceBlocks = pixelsPerBlock => {
            if (!pointerInside || pixelsPerBlock <= 0) {
                return Infinity;
            }

            const rect = canvas.getBoundingClientRect();
            const eyeX = rect.left + rect.width / 2;
            const eyeY = rect.bottom - canvas.clientHeight * 0.82;
            return Math.hypot(pointerX - eyeX, pointerY - eyeY) / pixelsPerBlock;
        };

        const pointerLookAngles = pixelsPerBlock => {
            const rect = canvas.getBoundingClientRect();
            const eyeX = rect.left + rect.width / 2;
            const eyeY = rect.bottom - canvas.clientHeight * 0.82;
            const dx = pointerX - eyeX;
            const dy = pointerY - eyeY;
            const depth = Math.max(pixelsPerBlock * 1.5, 1);
            const yaw = Math.atan2(-dx, -depth) * 180 / Math.PI;
            const horizontal = Math.hypot(dx, depth);
            // Screen Y grows downward. A pointer above the head has negative dy,
            // and the head should tilt upward toward it.
            const pitch = Math.atan2(-dy, horizontal) * 180 / Math.PI;

            return { yaw, pitch };
        };

        const trail = document.querySelector(".snow-golem-trail");
        const trailContext = trail ? trail.getContext("2d") : null;
        const snowBlocks = new Set();
        let trailBlockSize = 0;
        let lastSnowX = null;
        const snowTexture = new Image();
        let snowTextureReady = false;

        snowTexture.onload = () => {
            snowTextureReady = true;
            drawSnowTrail();
        };
        snowTexture.src = "./assets/snow/snow.png";

        const drawSnowTrail = () => {
            if (!trail || !trailContext) {
                return;
            }

            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.max(1, Math.round(window.innerWidth * pixelRatio));
            const height = Math.max(1, Math.round(trail.clientHeight * pixelRatio));

            if (trail.width !== width || trail.height !== height) {
                trail.width = width;
                trail.height = height;
            }

            trailContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            trailContext.clearRect(0, 0, window.innerWidth, trail.clientHeight);
            trailContext.imageSmoothingEnabled = false;

            if (trailBlockSize <= 0) {
                return;
            }

            if (!snowTextureReady) {
                return;
            }

            const blockSize = trailBlockSize;
            // One snow layer is 2 pixels high in a 16-pixel block.
            const layerHeight = Math.max(2, blockSize / 8);
            const bottom = trail.clientHeight;
            const textureHeight = snowTexture.naturalHeight || 16;
            const textureWidth = snowTexture.naturalWidth || 16;
            const sourceHeight = Math.max(1, Math.round(textureHeight / 8));

            snowBlocks.forEach(index => {
                const left = index * blockSize;

                const visibleWidth = Math.min(blockSize, window.innerWidth - left);

                trailContext.drawImage(
                    snowTexture,
                    0,
                    textureHeight - sourceHeight,
                    textureWidth * (visibleWidth / blockSize),
                    sourceHeight,
                    left,
                    bottom - layerHeight,
                    visibleWidth,
                    layerHeight
                );
            });
        };

        const placeSnowLayer = (centerX, pixelsPerBlock) => {
            if (!trail || pixelsPerBlock <= 0) {
                return;
            }

            trailBlockSize = pixelsPerBlock;
            let changed = false;

            // The snow golem leaves snow at the four positions around its feet.
            for (let corner = 0; corner < 4; corner += 1) {
                const offset = ((corner % 2) * 2 - 1) * 0.25 * pixelsPerBlock;
                const index = Math.floor((centerX + offset) / pixelsPerBlock);

                if (index >= 0 && index * pixelsPerBlock < window.innerWidth && !snowBlocks.has(index)) {
                    snowBlocks.add(index);
                    changed = true;
                }
            }

            if (changed) {
                trail.hidden = false;
                drawSnowTrail();
            }
        };

        const leaveSnowWhileWalking = (previousX, currentX, pixelsPerBlock) => {
            if (Math.abs(currentX - previousX) <= 0.0005) {
                return;
            }

            const golemCenter = currentX + canvas.clientWidth / 2;
            const from = lastSnowX === null ? golemCenter : lastSnowX;
            const distance = Math.abs(golemCenter - from);
            const steps = Math.max(1, Math.ceil(distance / Math.max(1, pixelsPerBlock / 4)));

            for (let step = 0; step <= steps; step += 1) {
                placeSnowLayer(from + (golemCenter - from) * (step / steps), pixelsPerBlock);
            }

            lastSnowX = golemCenter;
        };

        if (trail) {
            window.addEventListener("resize", drawSnowTrail);
        }

        const updateEntityTick = (travel, pixelsPerBlock) => {
            prevRotationYawHead = rotationYawHead;
            prevRenderYawOffset = renderYawOffset;

            const previousX = walkX;
            const checkGoals = tickCount % 3 === 0;
            tickCount += 1;
            const pointerNear = pointerDistanceBlocks(pixelsPerBlock) <= 6;

            if (checkGoals) {
                if (wandering && Math.abs(wanderTarget - walkX) < 1) {
                    wandering = false;
                }

                if (!wandering && Math.floor(Math.random() * 120) === 0) {
                    const offsetBlocks = Math.floor(Math.random() * 21) - 10;
                    wanderTarget = Math.min(
                        travel,
                        Math.max(0, walkX + offsetBlocks * pixelsPerBlock)
                    );

                    if (Math.abs(wanderTarget - walkX) >= 1) {
                        wandering = true;
                        lookIdle = false;
                    }
                }

                if (watchingPointer && (!pointerNear || watchTime <= 0)) {
                    watchingPointer = false;
                }

                if (!watchingPointer && pointerNear && Math.random() < 0.02) {
                    watchingPointer = true;
                    watchTime = 40 + Math.floor(Math.random() * 40);
                    lookIdle = false;
                }

                if (lookIdle && idleTime < 0) {
                    lookIdle = false;
                }

                if (!lookIdle && !wandering && !watchingPointer && Math.random() < 0.02) {
                    const lookAngle = Math.PI * 2 * Math.random();
                    const lookX = Math.cos(lookAngle);
                    const lookZ = Math.sin(lookAngle);

                    // Minecraft look direction: atan2(z, x) - 90 degrees.
                    lookTargetYaw = Math.atan2(lookZ, lookX) * 180 / Math.PI - 90;
                    idleTime = 20 + Math.floor(Math.random() * 20);
                    lookIdle = true;
                }
            } else {
                if (wandering && Math.abs(wanderTarget - walkX) < 1) {
                    wandering = false;
                }

                if (lookIdle && idleTime < 0) {
                    lookIdle = false;
                }

                if (watchingPointer && (!pointerNear || watchTime <= 0)) {
                    watchingPointer = false;
                }
            }

            if (wandering) {
                const distance = wanderTarget - walkX;
                direction = distance >= 0 ? 1 : -1;
                rotationYaw = updateRotation(rotationYaw, facingForDirection(direction), 90);

                const step = walkSpeed * tickDuration;
                if (Math.abs(distance) <= step) {
                    walkX = wanderTarget;
                } else {
                    walkX += direction * step;
                }
            }

            rotationPitch = 0;

            if (watchingPointer && pointerNear) {
                const angles = pointerLookAngles(pixelsPerBlock);
                lookTargetYaw = angles.yaw;
                lookTargetPitch = angles.pitch;
                watchTime -= 1;
                isLooking = true;
            } else if (lookIdle && !wandering) {
                idleTime -= 1;
                lookTargetPitch = 0;
                isLooking = true;
            }

            if (isLooking) {
                isLooking = false;
                rotationYawHead = updateRotation(rotationYawHead, lookTargetYaw, 10);
                rotationPitch = updateRotation(rotationPitch, lookTargetPitch, 40);
            } else {
                rotationYawHead = updateRotation(rotationYawHead, renderYawOffset, 10);
            }

            if (wandering) {
                const headDifference = wrapDegrees(rotationYawHead - renderYawOffset);

                if (headDifference < -75) {
                    rotationYawHead = renderYawOffset - 75;
                }

                if (headDifference > 75) {
                    rotationYawHead = renderYawOffset + 75;
                }
            }

            const moved = Math.abs(walkX - previousX);
            leaveSnowWhileWalking(previousX, walkX, pixelsPerBlock);

            if (moved > 0.0005) {
                renderYawOffset = rotationYaw;
                rotationYawHead = computeAngleWithBound(renderYawOffset, rotationYawHead, 75);
                prevBodyYawHead = rotationYawHead;
                bodyRotationTickCounter = 0;
            } else {
                let maxDifference = 75;

                if (Math.abs(rotationYawHead - prevBodyYawHead) > 15) {
                    bodyRotationTickCounter = 0;
                    prevBodyYawHead = rotationYawHead;
                } else {
                    bodyRotationTickCounter += 1;

                    if (bodyRotationTickCounter > 10) {
                        maxDifference = Math.max(
                            1 - (bodyRotationTickCounter - 10) / 10,
                            0
                        ) * 75;
                    }
                }

                renderYawOffset = computeAngleWithBound(
                    rotationYawHead,
                    renderYawOffset,
                    maxDifference
                );
            }
        };

        const bindAttribute = (location, buffer, size) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.enableVertexAttribArray(location);
            gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        };

        const render = now => {
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
            const height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));

            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }

            gl.viewport(0, 0, width, height);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            const aspect = width / height;
            const halfHeight = Math.max(radius, radius / aspect);
            const halfWidth = halfHeight * aspect;
            const delta = Math.min(Math.max((now - lastFrame) / 1000, 0), 0.1);
            lastFrame = now;

            const travel = Math.max(0, window.innerWidth - canvas.clientWidth);
            const pixelsPerBlock = canvas.clientHeight / (2 * halfHeight);

            if (!reduceMotion) {
                tickAccumulator += delta;

                let ticks = 0;
                while (tickAccumulator >= tickDuration && ticks < 5) {
                    updateEntityTick(travel, pixelsPerBlock);
                    tickAccumulator -= tickDuration;
                    ticks += 1;
                }

                if (ticks >= 5) {
                    tickAccumulator = 0;
                }
            }

            if (walkX > travel) {
                walkX = travel;
            }

            canvas.style.transform = `translate3d(${walkX}px, 0, 0)`;

            const partialTick = reduceMotion ? 1 : Math.min(1, tickAccumulator / tickDuration);
            const bodyYaw = prevRenderYawOffset + wrapDegrees(renderYawOffset - prevRenderYawOffset) * partialTick;
            const headYaw = prevRotationYawHead + wrapDegrees(rotationYawHead - prevRotationYawHead) * partialTick;
            const relativeHeadYaw = wrapDegrees(headYaw - bodyYaw) * Math.PI / 180;

            updateHeadMatrices(relativeHeadYaw, rotationPitch * Math.PI / 180);

            // The body follows the entity's render yaw. While moving, it faces the
            // walking direction and is turned 15 degrees toward the screen.
            const turn = bodyYaw * Math.PI / 180;
            const projection = orthographic(-halfWidth, halfWidth, -halfHeight, halfHeight, -10, 10);
            const modelMotion = translationMatrix(-center[0], -min[1], -center[2]);
            const bottomGap = 0.03;
            const view = multiplyMatrices(
                translationMatrix(0, -halfHeight + bottomGap, 0),
                multiplyMatrices(
                    multiplyMatrices(rotationX(tilt), rotationY(turn)),
                    modelMotion
                )
            );
            const viewProjection = multiplyMatrices(projection, view);

            gl.uniformMatrix4fv(locations.viewProjection, false, viewProjection);

            gl.bindTexture(gl.TEXTURE_2D, texture);

            draws.forEach(draw => {
                gl.uniformMatrix4fv(locations.model, false, draw.matrix);
                bindAttribute(locations.position, draw.position, 3);
                bindAttribute(locations.normal, draw.normal, 3);
                bindAttribute(locations.texCoord, draw.texCoord, 2);

                if (draw.indices) {
                    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, draw.indices);
                    gl.drawElements(draw.mode, draw.count, draw.indexType, 0);
                } else {
                    gl.drawArrays(draw.mode, 0, draw.count);
                }
            });

            const headDraw = draws.find(draw => draw.nodeIndex === 0);

            if (headDraw) {
                latestPumpkinPose = {
                    headMatrix: new Float32Array(headDraw.matrix),
                    viewProjection: new Float32Array(viewProjection),
                    turn,
                    pixelsPerBlock,
                };
            }

            if (pumpkinEquipped && pumpkinDraw && pumpkinTexture && headDraw) {
                // The pumpkin uses the head mesh transform, so it turns and
                // tilts together with the head.
                gl.bindTexture(gl.TEXTURE_2D, pumpkinTexture);
                gl.uniformMatrix4fv(locations.model, false, headDraw.matrix);
                bindAttribute(locations.position, pumpkinDraw.position, 3);
                bindAttribute(locations.normal, pumpkinDraw.normal, 3);
                bindAttribute(locations.texCoord, pumpkinDraw.texCoord, 2);
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pumpkinDraw.indices);
                gl.drawElements(gl.TRIANGLES, pumpkinDraw.count, gl.UNSIGNED_SHORT, 0);
                gl.bindTexture(gl.TEXTURE_2D, texture);
            }

            if (!reduceMotion) {
                requestAnimationFrame(render);
            }
        };

        requestAnimationFrame(render);

        if (reduceMotion) {
            window.addEventListener("resize", () => requestAnimationFrame(render));
        }
    } catch (error) {
        canvas.hidden = true;
        console.error(error);
    }
}

if (isSnowGolemSeason) {
    showSnowGolem();
}

function chestLidEase(lidAngle) {
    // Same cubic ease used when ModelChest.rotateAngleX is applied from lidAngle.
    let openAmount = 1 - lidAngle;
    openAmount = 1 - openAmount * openAmount * openAmount;
    return openAmount * Math.PI / 2;
}

async function showChristmasChest() {
    const canvas = document.querySelector(".christmas-chest");

    if (!canvas) {
        return;
    }

    const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
    });

    if (!gl) {
        return;
    }

    try {
        const response = await fetch("./assets/christmas/chest.glb");

        if (!response.ok) {
            return;
        }

        const { json: gltf, binary } = parseGlb(await response.arrayBuffer());
        const vertexShader = compileShader(gl, gl.VERTEX_SHADER, `
            attribute vec3 aPosition;
            attribute vec3 aNormal;
            attribute vec2 aTexCoord;
            uniform mat4 uModel;
            uniform mat4 uViewProjection;
            varying vec2 vTexCoord;
            varying vec3 vNormal;

            void main() {
                vTexCoord = aTexCoord;
                vNormal = mat3(uModel) * aNormal;
                gl_Position = uViewProjection * uModel * vec4(aPosition, 1.0);
            }
        `);
        const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, `
            precision mediump float;

            uniform sampler2D uTexture;
            varying vec2 vTexCoord;
            varying vec3 vNormal;

            void main() {
                vec4 color = texture2D(uTexture, vTexCoord);

                if (color.a < 0.05) {
                    discard;
                }

                vec3 normal = normalize(vNormal);
                float shade = 0.8;

                if (normal.y > 0.5) {
                    shade = 1.0;
                } else if (normal.y < -0.5) {
                    shade = 0.5;
                } else if (abs(normal.x) > abs(normal.z)) {
                    shade = 0.62;
                }

                gl_FragColor = vec4(color.rgb * shade, color.a);
            }
        `);
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(program));
        }

        gl.useProgram(program);

        const locations = {
            position: gl.getAttribLocation(program, "aPosition"),
            normal: gl.getAttribLocation(program, "aNormal"),
            texCoord: gl.getAttribLocation(program, "aTexCoord"),
            model: gl.getUniformLocation(program, "uModel"),
            viewProjection: gl.getUniformLocation(program, "uViewProjection"),
            texture: gl.getUniformLocation(program, "uTexture"),
        };

        const draws = [];
        const restPositions = [];

        const createBuffer = (data, target) => {
            const buffer = gl.createBuffer();
            gl.bindBuffer(target, buffer);
            gl.bufferData(target, data, gl.STATIC_DRAW);
            return buffer;
        };

        const transformPoint = (matrix, x, y, z) => [
            matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
            matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
            matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
        ];

        const identity = new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1,
        ]);
        const scene = gltf.scenes[gltf.scene || 0];
        const hingeNodeIndexes = new Set(
            gltf.nodes
                .map((node, index) => ({ node, index }))
                .filter(({ node }) =>
                    (node.name === "lid" || node.name === "knob") &&
                    Array.isArray(node.children)
                )
                .map(({ index }) => index)
        );

        const hingeMatrix = (node, openAngle) => {
            const [tx, ty, tz] = node.translation || [0, 0, 0];
            const rest = nodeMatrix({
                rotation: node.rotation,
                scale: node.scale,
                matrix: node.matrix,
            });

            return multiplyMatrices(
                translationMatrix(tx, ty, tz),
                multiplyMatrices(rotationX(openAngle), rest)
            );
        };

        const visit = (nodeIndex, parentMatrix) => {
            const node = gltf.nodes[nodeIndex];
            const matrix = multiplyMatrices(parentMatrix, nodeMatrix(node));

            if (node.mesh !== undefined) {
                gltf.meshes[node.mesh].primitives.forEach(primitive => {
                    const position = readAccessor(gltf, binary, primitive.attributes.POSITION);
                    const normal = readAccessor(gltf, binary, primitive.attributes.NORMAL);
                    const texCoord = readAccessor(gltf, binary, primitive.attributes.TEXCOORD_0);
                    const indices = primitive.indices !== undefined
                        ? readAccessor(gltf, binary, primitive.indices)
                        : null;

                    for (let index = 0; index < position.values.length; index += 3) {
                        restPositions.push({
                            nodeIndex,
                            point: [
                                position.values[index],
                                position.values[index + 1],
                                position.values[index + 2],
                            ],
                        });
                    }

                    draws.push({
                        nodeIndex,
                        matrix,
                        position: createBuffer(position.values, gl.ARRAY_BUFFER),
                        normal: createBuffer(normal.values, gl.ARRAY_BUFFER),
                        texCoord: createBuffer(texCoord.values, gl.ARRAY_BUFFER),
                        indices: indices ? createBuffer(indices.values, gl.ELEMENT_ARRAY_BUFFER) : null,
                        indexType: indices ? indices.componentType : null,
                        count: indices ? indices.values.length : position.values.length / 3,
                        mode: primitive.mode === undefined ? gl.TRIANGLES : primitive.mode,
                    });
                });
            }

            (node.children || []).forEach(child => visit(child, matrix));
        };

        scene.nodes.forEach(nodeIndex => visit(nodeIndex, identity));

        const nodeWorldMatrices = new Map();

        const updateChestMatrices = openAngle => {
            const visitNode = (nodeIndex, parentMatrix) => {
                const node = gltf.nodes[nodeIndex];
                const local = hingeNodeIndexes.has(nodeIndex)
                    ? hingeMatrix(node, openAngle)
                    : nodeMatrix(node);
                const matrix = multiplyMatrices(parentMatrix, local);
                nodeWorldMatrices.set(nodeIndex, matrix);
                (node.children || []).forEach(child => visitNode(child, matrix));
            };

            scene.nodes.forEach(nodeIndex => visitNode(nodeIndex, identity));
            draws.forEach(draw => {
                draw.matrix = nodeWorldMatrices.get(draw.nodeIndex);
            });
        };

        const collectWorldPoints = openAngle => {
            updateChestMatrices(openAngle);
            return restPositions.map(entry =>
                transformPoint(
                    nodeWorldMatrices.get(entry.nodeIndex),
                    entry.point[0],
                    entry.point[1],
                    entry.point[2]
                )
            );
        };

        // Look down from above at a 45deg corner, with the front latch facing the camera.
        // The chest model is flipped on X, so +45deg tilt shows the lid from above.
        // Yaw 135deg puts the latch on the left side of the chest.
        const tilt = 45 * Math.PI / 180;
        const turn = 135 * Math.PI / 180;
        const viewRotation = multiplyMatrices(rotationX(tilt), rotationY(turn));
        const closedPoints = collectWorldPoints(0);
        const openPoints = collectWorldPoints(Math.PI / 2);
        const min = [Infinity, Infinity, Infinity];
        const max = [-Infinity, -Infinity, -Infinity];

        closedPoints.forEach(point => {
            for (let axis = 0; axis < 3; axis += 1) {
                min[axis] = Math.min(min[axis], point[axis]);
                max[axis] = Math.max(max[axis], point[axis]);
            }
        });

        const center = [
            (min[0] + max[0]) / 2,
            (min[1] + max[1]) / 2,
            (min[2] + max[2]) / 2,
        ];
        const projectWorldPoint = point => transformPoint(
            viewRotation,
            point[0] - center[0],
            point[1],
            point[2] - center[2]
        );
        let projectedMinX = Infinity;
        let projectedMaxX = -Infinity;
        let projectedMinY = Infinity;
        let projectedMaxY = -Infinity;
        let frameMinX = Infinity;
        let frameMaxX = -Infinity;

        closedPoints.forEach(point => {
            const projected = projectWorldPoint(point);
            projectedMinX = Math.min(projectedMinX, projected[0]);
            projectedMaxX = Math.max(projectedMaxX, projected[0]);
            projectedMinY = Math.min(projectedMinY, projected[1]);
            projectedMaxY = Math.max(projectedMaxY, projected[1]);
            frameMinX = Math.min(frameMinX, projected[0]);
            frameMaxX = Math.max(frameMaxX, projected[0]);
        });

        openPoints.forEach(point => {
            const projected = projectWorldPoint(point);
            projectedMinY = Math.min(projectedMinY, projected[1]);
            projectedMaxY = Math.max(projectedMaxY, projected[1]);
            frameMinX = Math.min(frameMinX, projected[0]);
            frameMaxX = Math.max(frameMaxX, projected[0]);
        });

        const radius = ((projectedMaxX - projectedMinX) / 2) * 1.04;
        const projectedHeight = projectedMaxY - projectedMinY;
        const frameWidth = frameMaxX - frameMinX;
        const frameCenterX = (frameMinX + frameMaxX) / 2;
        const padding = radius * 0.08;
        let baseWidth = 0;

        const fitChestCanvas = () => {
            canvas.style.width = "";
            canvas.style.height = "";
            baseWidth = canvas.clientWidth;

            if (baseWidth <= 0) {
                return;
            }

            const pxPerUnit = baseWidth / (radius * 2);
            canvas.style.width = `${Math.ceil((frameWidth + padding * 2) * pxPerUnit)}px`;
            canvas.style.height = `${Math.ceil((projectedHeight + padding * 2) * pxPerUnit)}px`;
        };

        window.addEventListener("resize", fitChestCanvas);

        const imageInfo = gltf.images[gltf.textures[0].source];
        const imageView = gltf.bufferViews[imageInfo.bufferView];
        const imageBytes = binary.slice(
            imageView.byteOffset || 0,
            (imageView.byteOffset || 0) + imageView.byteLength
        );
        const image = await loadImage(imageBytes, imageInfo.mimeType);
        const texture = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        if (draws.some(draw => draw.indexType === 5125)) {
            gl.getExtension("OES_element_index_uint");
        }

        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.clearColor(0, 0, 0, 0);
        gl.uniform1i(locations.texture, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);

        canvas.hidden = false;
        fitChestCanvas();

        const lootLayer = document.createElement("div");
        lootLayer.className = "christmas-chest-loot";
        lootLayer.setAttribute("aria-hidden", "true");

        const lootItems = [
            { src: "./assets/christmas/diamond.png", x: -0.85, y: -1.2, delay: 0 },
            { src: "./assets/christmas/emerald.png", x: 0.42, y: -1.32, delay: 0.08 },
            { src: "./assets/christmas/cake.png", x: -1.72, y: -0.42, delay: 0.14 },
            { src: "./assets/christmas/gold_ingot.png", x: -0.48, y: -0.78, delay: 0.2 },
            { src: "./assets/christmas/cooked_chicken.png", x: -1.5, y: 0.38, delay: 0.26 },
        ].map(item => {
            const image = document.createElement("img");
            image.src = item.src;
            image.alt = "";
            lootLayer.appendChild(image);
            return { ...item, image };
        });

        document.body.appendChild(lootLayer);

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const easeOutCubic = t => 1 - (1 - t) ** 3;

        const updateLoot = (openAmount, now) => {
            const rect = canvas.getBoundingClientRect();

            if (rect.width <= 0 || rect.height <= 0) {
                return;
            }

            const size = Math.max(18, Math.min(32, rect.width * 0.24));
            const originX = rect.left + rect.width * 0.52;
            const originY = rect.top + rect.height * 0.64;
            const travel = size;
            const minY = 52 + size / 2;
            const maxX = window.innerWidth - 8 - size / 2;

            lootItems.forEach((item, index) => {
                const delayed = Math.min(1, Math.max(0, (openAmount - item.delay) / (1 - item.delay)));
                const eased = easeOutCubic(delayed);
                const bob = !reduceMotion && openAmount >= 0.98 && eased > 0.98
                    ? Math.sin(now / 280 + index * 0.9) * 2.2
                    : 0;
                const x = Math.min(maxX, originX + item.x * travel * eased);
                const y = Math.max(minY, originY + item.y * travel * eased + bob);

                item.image.style.width = `${size}px`;
                item.image.style.height = `${size}px`;
                item.image.style.left = `${x}px`;
                item.image.style.top = `${y}px`;
                item.image.style.opacity = String(eased);
                item.image.style.transform = `translate(-50%, -50%) scale(${0.28 + 0.72 * eased})`;
            });
        };

        const tickDuration = 1 / 20;
        let lidAngle = 0;
        let prevLidAngle = 0;
        let numPlayersUsing = 0;
        let lastFrame = performance.now();
        let tickAccumulator = 0;

        const pointerHitsChest = (clientX, clientY) => {
            const rect = canvas.getBoundingClientRect();

            if (
                canvas.hidden ||
                rect.width <= 0 ||
                rect.height <= 0 ||
                clientX < rect.left ||
                clientX >= rect.right ||
                clientY < rect.top ||
                clientY >= rect.bottom
            ) {
                return false;
            }

            const x = Math.floor((clientX - rect.left) / rect.width * canvas.width);
            const y = Math.floor((rect.bottom - clientY) / rect.height * canvas.height);
            const pixel = new Uint8Array(4);

            gl.readPixels(
                Math.min(Math.max(x, 0), canvas.width - 1),
                Math.min(Math.max(y, 0), canvas.height - 1),
                1,
                1,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                pixel
            );

            return pixel[3] > 10;
        };

        const pointerHitsLoot = (clientX, clientY) => lootItems.some(item => {
            if (Number(item.image.style.opacity) < 0.45) {
                return false;
            }

            const rect = item.image.getBoundingClientRect();
            return (
                clientX >= rect.left &&
                clientX < rect.right &&
                clientY >= rect.top &&
                clientY < rect.bottom
            );
        });

        const updateChestCursor = (clientX, clientY, inside) => {
            document.body.classList.toggle(
                "chest-cursor",
                inside && (pointerHitsChest(clientX, clientY) || pointerHitsLoot(clientX, clientY))
            );
        };

        const toggleChest = () => {
            // TileEntityChest.openInventory / closeInventory only change who is using it.
            if (numPlayersUsing > 0) {
                numPlayersUsing = Math.max(0, numPlayersUsing - 1);
            } else {
                numPlayersUsing += 1;
            }

            canvas.setAttribute(
                "aria-label",
                numPlayersUsing > 0 ? "Close Christmas chest" : "Christmas chest"
            );

            if (reduceMotion) {
                prevLidAngle = numPlayersUsing > 0 ? 1 : 0;
                lidAngle = prevLidAngle;
                requestAnimationFrame(render);
            }
        };

        const updateChestTick = () => {
            // TileEntityChest.update(): lidAngle moves by 0.1 toward open or closed.
            prevLidAngle = lidAngle;

            if (
                (numPlayersUsing === 0 && lidAngle > 0) ||
                (numPlayersUsing > 0 && lidAngle < 1)
            ) {
                if (numPlayersUsing > 0) {
                    lidAngle += 0.1;
                } else {
                    lidAngle -= 0.1;
                }

                if (lidAngle > 1) {
                    lidAngle = 1;
                }

                if (lidAngle < 0) {
                    lidAngle = 0;
                }
            }
        };

        window.addEventListener("pointermove", event => {
            updateChestCursor(event.clientX, event.clientY, event.pointerType !== "touch");
        });

        document.addEventListener("pointerleave", () => {
            document.body.classList.remove("chest-cursor");
        });

        document.addEventListener("click", event => {
            if (
                !pointerHitsChest(event.clientX, event.clientY) &&
                !pointerHitsLoot(event.clientX, event.clientY)
            ) {
                return;
            }

            event.stopPropagation();
            toggleChest();
        });

        canvas.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleChest();
            }
        });

        const bindAttribute = (location, buffer, size) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.enableVertexAttribArray(location);
            gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        };

        const render = now => {
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
            const height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));

            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }

            gl.viewport(0, 0, width, height);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            const pxPerUnit = (baseWidth * pixelRatio) / (radius * 2);
            const halfWidth = width / (2 * pxPerUnit);
            const halfHeight = height / (2 * pxPerUnit);
            const delta = Math.min(Math.max((now - lastFrame) / 1000, 0), 0.1);
            lastFrame = now;

            if (!reduceMotion) {
                tickAccumulator += delta;

                let ticks = 0;
                while (tickAccumulator >= tickDuration && ticks < 5) {
                    updateChestTick();
                    tickAccumulator -= tickDuration;
                    ticks += 1;
                }

                if (ticks >= 5) {
                    tickAccumulator = 0;
                }
            }

            const partialTick = reduceMotion ? 1 : Math.min(1, tickAccumulator / tickDuration);
            const interpolatedLid = prevLidAngle + (lidAngle - prevLidAngle) * partialTick;
            const openAngle = chestLidEase(interpolatedLid);

            updateChestMatrices(openAngle);
            updateLoot(interpolatedLid, now);

            const projection = orthographic(-halfWidth, halfWidth, -halfHeight, halfHeight, -10, 10);
            const modelMotion = translationMatrix(-center[0], 0, -center[2]);
            const view = multiplyMatrices(
                translationMatrix(-frameCenterX, -halfHeight - projectedMinY + padding, 0),
                multiplyMatrices(viewRotation, modelMotion)
            );
            const viewProjection = multiplyMatrices(projection, view);

            gl.uniformMatrix4fv(locations.viewProjection, false, viewProjection);
            gl.bindTexture(gl.TEXTURE_2D, texture);

            draws.forEach(draw => {
                gl.uniformMatrix4fv(locations.model, false, draw.matrix);
                bindAttribute(locations.position, draw.position, 3);
                bindAttribute(locations.normal, draw.normal, 3);
                bindAttribute(locations.texCoord, draw.texCoord, 2);

                if (draw.indices) {
                    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, draw.indices);
                    gl.drawElements(draw.mode, draw.count, draw.indexType, 0);
                } else {
                    gl.drawArrays(draw.mode, 0, draw.count);
                }
            });

            if (!reduceMotion) {
                requestAnimationFrame(render);
            }
        };

        requestAnimationFrame(render);

        if (reduceMotion) {
            window.addEventListener("resize", () => requestAnimationFrame(render));
        }
    } catch (error) {
        canvas.hidden = true;
        console.error(error);
    }
}

if (month === 11 && day === 25) {
    showChristmasChest();
}

document.addEventListener("keydown", event => {
    if (event.key.length !== 1) {
        return;
    }

    typedSequence = `${typedSequence}${event.key}`.slice(-4);

    if (typedSequence.toLowerCase() === "snow") {
        startSnow();
        typedSequence = "";
    }
});
