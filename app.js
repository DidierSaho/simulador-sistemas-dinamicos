"use strict";

const COLORS = {
  bg: "#120f18",
  grid: "rgba(185, 171, 201, 0.14)",
  axis: "rgba(246, 242, 255, 0.58)",
  text: "#f6f2ff",
  muted: "#b9abc9",
  cyan: "#8be9fd",
  green: "#50fa7b",
  pink: "#ff79c6",
  purple: "#bd93f9",
  yellow: "#f1fa8c",
  orange: "#ffb86c",
  red: "#ff5555"
};

const NUMERIC = {
  minTime: 1 / 100,
  minDt: 1 / 2000,
  derivativeMinStep: 1 / 1_000_000,
  derivativeRelativeStep: 1 / 100_000,
  derivativeSpanStep: 1 / 10_000_000,
  rootPadding: 1 / 100_000_000,
  rootMergeTolerance: 1 / 100_000,
  nearZeroTolerance: 1 / 10_000_000,
  bisectionTolerance: 1 / 10_000_000_000,
  slopeTolerance: 1 / 100_000,
  signProbeMin: 1 / 10_000,
  semistableProbeRatio: 0.006
};

const PRESETS = {
  fishing: {
    name: "Logístico con pesca",
    equation: "r*x*(1 - x/k) - h",
    params: [
      { key: "r", label: "r", value: 0.5 },
      { key: "k", label: "k", value: 100 },
      { key: "h", label: "h", value: 5 }
    ],
    xMin: 0,
    xMax: 100,
    tMax: 20,
    dt: 0.02,
    initial: "20; 10"
  },
  logistic: {
    name: "Logístico simple",
    equation: "r*x*(1 - x/k)",
    params: [
      { key: "r", label: "r", value: 0.15 },
      { key: "k", label: "k", value: 20000 }
    ],
    xMin: 0,
    xMax: 24000,
    tMax: 90,
    dt: 0.1,
    initial: "1500; 8000; 22000"
  },
  verhulst: {
    name: "Contagio Verhulst",
    equation: "k*x*(n - x)",
    params: [
      { key: "k", label: "k", value: 0.015 },
      { key: "n", label: "n", value: 100 }
    ],
    xMin: 0,
    xMax: 110,
    tMax: 8,
    dt: 0.01,
    initial: "1; 20; 70"
  },
  custom: {
    name: "Personalizado",
    equation: "x - x^3",
    params: [
      { key: "r", label: "r", value: 1 },
      { key: "k", label: "k", value: 10 },
      { key: "h", label: "h", value: 0 },
      { key: "n", label: "n", value: 100 },
      { key: "a", label: "a", value: 1 },
      { key: "b", label: "b", value: 0 }
    ],
    xMin: -2.5,
    xMax: 2.5,
    tMax: 8,
    dt: 0.02,
    initial: "-1.8; -0.6; 0.2; 1.6"
  }
};

const LINEAR_2D_PRESETS = [
  { id: "1", label: "1. x'=x, y'=y", matrix: [1, 0, 0, 1] },
  { id: "2", label: "2. x'=-y, y'=x", matrix: [0, -1, 1, 0] },
  { id: "3", label: "3. x'=x, y'=-y", matrix: [1, 0, 0, -1] },
  { id: "4", label: "4. x'=y-x, y'=-x-y", matrix: [-1, 1, -1, -1] },
  { id: "5", label: "5. x'=x+y, y'=x+y", matrix: [1, 1, 1, 1] },
  { id: "6", label: "6. x'=-y, y'=x", matrix: [0, -1, 1, 0] },
  { id: "7", label: "7. x'=2y, y'=2x", matrix: [0, 2, 2, 0] },
  { id: "8", label: "8. x'=x-y, y'=x+y", matrix: [1, -1, 1, 1] },
  { id: "9", label: "9. x'=x-2y, y'=-2x+y", matrix: [1, -2, -2, 1] },
  { id: "10", label: "10. x'=x+2y, y'=4x+3y", matrix: [1, 2, 4, 3] },
  { id: "11", label: "11. x'=x-2y, y'=x+y", matrix: [1, -2, 1, 1] },
  { id: "12", label: "12. x'=x-y, y'=3x+3y", matrix: [1, -1, 3, 3] },
  { id: "13", label: "13. x'=-4x+3y, y'=-6x+5y", matrix: [-4, 3, -6, 5] },
  { id: "14", label: "14. x'=6x-y, y'=5x+4y", matrix: [6, -1, 5, 4] },
  { id: "15", label: "15. x'=x+2y, y'=2x-4y", matrix: [1, 2, 2, -4] },
  { id: "16", label: "16. x'=2x-5y, y'=4x-2y", matrix: [2, -5, 4, -2] },
  { id: "17", label: "17. x'=-5x+2y, y'=-10x+3y", matrix: [-5, 2, -10, 3] },
  { id: "18", label: "18. x'=-2x+3y, y'=-6x+4y", matrix: [-2, 3, -6, 4] },
  { id: "19", label: "19. x'=5x-4y, y'=x+y", matrix: [5, -4, 1, 1] },
  { id: "20", label: "20. x'=3x+y, y'=x+3y", matrix: [3, 1, 1, 3] },
  { id: "21", label: "21. x'=y, y'=6x+y", matrix: [0, 1, 6, 1] },
  { id: "22", label: "22. x'=2x-2y, y'=4x-2y", matrix: [2, -2, 4, -2] },
  { id: "23", label: "23. x'=x+2y, y'=2x+y", matrix: [1, 2, 2, 1] },
  { id: "24", label: "24. x'=2x+3y, y'=2x+y", matrix: [2, 3, 2, 1] },
  { id: "25", label: "25. x'=-3x-4y, y'=2x+y", matrix: [-3, -4, 2, 1] },
  { id: "26", label: "26. x'=3x-y, y'=9x-3y", matrix: [3, -1, 9, -3] },
  { id: "27", label: "27. x'=-2x+y, y'=x-2y", matrix: [-2, 1, 1, -2] },
  { id: "28", label: "28. x'=x+3y, y'=x-y", matrix: [1, 3, 1, -1] },
  { id: "29", label: "29. X'=[[a,-2],[2,1]]X (a=3)", matrix: [3, -2, 2, 1] }
];

const state = {
  preset: "fishing",
  equation: PRESETS.fishing.equation,
  params: {},
  xMin: 0,
  xMax: 100,
  tMax: 20,
  dt: 0.02,
  initial: "20; 10",
  analysis: null,
  animate: true,
  frame: 0
};

const state2d = {
  preset: "9",
  matrix: [1, -2, -2, 1],
  range: 4,
  tMax: 5,
  dt: 0.025,
  initial: "3,1; -3,1; 1,3; -1,-3; 2,-2; -2,2",
  animate: true,
  frame: 0,
  analysis: null
};

const els = {
  status: document.getElementById("statusPill"),
  preset: document.getElementById("presetSelect"),
  equation: document.getElementById("equationInput"),
  params: document.getElementById("paramGrid"),
  xMin: document.getElementById("xMinInput"),
  xMax: document.getElementById("xMaxInput"),
  tMax: document.getElementById("tMaxInput"),
  dt: document.getElementById("dtInput"),
  initial: document.getElementById("initialInput"),
  run: document.getElementById("runButton"),
  animate: document.getElementById("animationToggle"),
  metrics: document.getElementById("metricsStrip"),
  equilibria: document.getElementById("equilibriumList"),
  explanation: document.getElementById("modelExplanation"),
  phase: document.getElementById("phaseCanvas"),
  time: document.getElementById("timeCanvas"),
  phaseBadge: document.getElementById("phaseBadge"),
  timeBadge: document.getElementById("timeBadge")
};

const els2d = {
  status: document.getElementById("status2dPill"),
  preset: document.getElementById("preset2dSelect"),
  run: document.getElementById("run2dButton"),
  a: document.getElementById("a2dInput"),
  b: document.getElementById("b2dInput"),
  c: document.getElementById("c2dInput"),
  d: document.getElementById("d2dInput"),
  range: document.getElementById("range2dInput"),
  tMax: document.getElementById("tMax2dInput"),
  initial: document.getElementById("initial2dInput"),
  animate: document.getElementById("animation2dToggle"),
  metrics: document.getElementById("metrics2dStrip"),
  canvas: document.getElementById("phase2dCanvas"),
  summary: document.getElementById("linear2dSummary"),
  explanation: document.getElementById("linear2dExplanation")
};

function numberFormat(value, digits = 2) {
  if (!Number.isFinite(value)) return "no definido";
  const abs = Math.abs(value);
  const maxDigits = abs >= 1000 ? 0 : abs >= 100 ? 1 : abs > 0 && abs < 0.1 ? Math.max(digits, 3) : digits;
  return new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: 0
  }).format(value);
}

function loadPreset(key) {
  const preset = PRESETS[key];
  state.preset = key;
  state.equation = preset.equation;
  state.xMin = preset.xMin;
  state.xMax = preset.xMax;
  state.tMax = preset.tMax;
  state.dt = preset.dt;
  state.initial = preset.initial;
  state.params = Object.fromEntries(preset.params.map((param) => [param.key, param.value]));
  els.equation.value = state.equation;
  els.xMin.value = state.xMin;
  els.xMax.value = state.xMax;
  els.tMax.value = state.tMax;
  els.dt.value = state.dt;
  els.initial.value = state.initial;
  renderParamInputs(preset.params);
  simulate();
}

function renderParamInputs(params) {
  els.params.innerHTML = "";
  params.forEach((param) => {
    const label = document.createElement("label");
    label.className = "field";
    label.innerHTML = `
      <span>${param.label}</span>
      <input data-param="${param.key}" type="number" step="any" value="${param.value}">
    `;
    els.params.appendChild(label);
  });

  els.params.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      state.params[input.dataset.param] = toNumber(input.value, state.params[input.dataset.param] ?? 0);
      simulate();
    });
  });
}

function syncStateFromInputs() {
  state.equation = els.equation.value.trim();
  state.xMin = toNumber(els.xMin.value, state.xMin);
  state.xMax = toNumber(els.xMax.value, state.xMax);
  state.tMax = Math.max(NUMERIC.minTime, toNumber(els.tMax.value, state.tMax));
  state.dt = Math.max(NUMERIC.minDt, toNumber(els.dt.value, state.dt));
  state.initial = els.initial.value;
  els.params.querySelectorAll("input").forEach((input) => {
    state.params[input.dataset.param] = toNumber(input.value, 0);
  });
}

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function compileEquation(expression, params) {
  const jsExpression = expression.replace(/\^/g, "**");
  const names = [
    "x", "t",
    ...Object.keys(params),
    "sin", "cos", "tan", "asin", "acos", "atan", "exp", "log", "sqrt", "abs",
    "pow", "min", "max", "floor", "ceil", "PI", "E"
  ];
  const values = [
    null, null,
    ...Object.values(params),
    Math.sin, Math.cos, Math.tan, Math.asin, Math.acos, Math.atan, Math.exp, Math.log, Math.sqrt, Math.abs,
    Math.pow, Math.min, Math.max, Math.floor, Math.ceil, Math.PI, Math.E
  ];
  const fn = new Function(...names, `"use strict"; return (${jsExpression});`);

  return (x, t = 0) => {
    values[0] = x;
    values[1] = t;
    const result = fn(...values);
    if (!Number.isFinite(result)) return NaN;
    return result;
  };
}

function derivativeAt(f, x, span) {
  const h = Math.max(
    NUMERIC.derivativeMinStep,
    Math.abs(x) * NUMERIC.derivativeRelativeStep,
    span * NUMERIC.derivativeSpanStep
  );
  const left = f(x - h);
  const right = f(x + h);
  if (!Number.isFinite(left) || !Number.isFinite(right)) return NaN;
  return (right - left) / (2 * h);
}

function findEquilibria(f, min, max) {
  const roots = [];
  const samples = 1400;
  let prevX = min;
  let prevY = f(prevX);

  const pushRoot = (root) => {
    if (!Number.isFinite(root) || root < min - NUMERIC.rootPadding || root > max + NUMERIC.rootPadding) return;
    const mergeTolerance = Math.max(NUMERIC.rootMergeTolerance, (max - min) * NUMERIC.rootMergeTolerance);
    if (!roots.some((item) => Math.abs(item - root) < mergeTolerance)) {
      roots.push(root);
    }
  };

  for (let i = 1; i <= samples; i += 1) {
    const x = min + ((max - min) * i) / samples;
    const y = f(x);

    if (Number.isFinite(prevY) && Math.abs(prevY) < NUMERIC.nearZeroTolerance) pushRoot(prevX);
    if (Number.isFinite(y) && Math.abs(y) < NUMERIC.nearZeroTolerance) pushRoot(x);

    if (Number.isFinite(prevY) && Number.isFinite(y) && prevY * y < 0) {
      pushRoot(bisect(f, prevX, x));
    }

    prevX = x;
    prevY = y;
  }

  return roots.sort((a, b) => a - b);
}

function bisect(f, a, b) {
  let left = a;
  let right = b;
  let fLeft = f(left);
  for (let i = 0; i < 80; i += 1) {
    const mid = (left + right) / 2;
    const fMid = f(mid);
    if (!Number.isFinite(fMid) || Math.abs(fMid) < NUMERIC.bisectionTolerance) return mid;
    if (fLeft * fMid <= 0) {
      right = mid;
    } else {
      left = mid;
      fLeft = fMid;
    }
  }
  return (left + right) / 2;
}

function classifyEquilibrium(f, root, derivative, span) {
  const slopeTol = NUMERIC.slopeTolerance;
  if (Number.isFinite(derivative) && derivative < -slopeTol) {
    return { key: "stable", label: "estable", detail: "atractor local: las trayectorias cercanas se acercan" };
  }
  if (Number.isFinite(derivative) && derivative > slopeTol) {
    return { key: "unstable", label: "inestable", detail: "repulsor local: las trayectorias cercanas se alejan" };
  }

  const eps = Math.max(span * NUMERIC.semistableProbeRatio, NUMERIC.signProbeMin);
  const left = f(root - eps);
  const right = f(root + eps);
  if (left > 0 && right < 0) {
    return { key: "stable", label: "estable no hiperbólico", detail: "atractor detectado por cambio de signo" };
  }
  if (left < 0 && right > 0) {
    return { key: "unstable", label: "inestable no hiperbólico", detail: "repulsor detectado por cambio de signo" };
  }
  if (left > 0 && right > 0) {
    return { key: "semistable", label: "semestable", detail: "atrae desde la izquierda y repele hacia la derecha" };
  }
  if (left < 0 && right < 0) {
    return { key: "semistable", label: "semestable", detail: "repele hacia la izquierda y atrae desde la derecha" };
  }
  return { key: "semistable", label: "no concluyente", detail: "requiere análisis simbólico o un intervalo más amplio" };
}

function buildAnalysis(f) {
  const min = Math.min(state.xMin, state.xMax);
  const max = Math.max(state.xMin, state.xMax);
  const span = max - min;
  const roots = findEquilibria(f, min, max);
  const equilibria = roots.map((root) => {
    const derivative = derivativeAt(f, root, span);
    return {
      x: root,
      derivative,
      nature: classifyEquilibrium(f, root, derivative, span)
    };
  });

  const initialConditions = parseInitialConditions(state.initial);
  const solutions = initialConditions.map((x0) => integrateRK4(f, x0, state.tMax, state.dt, min, max));
  const samples = sampleFunction(f, min, max, 1000);
  return { min, max, span, equilibria, initialConditions, solutions, samples };
}

function parseInitialConditions(input) {
  return input
    .split(/[;,\s]+/)
    .map((part) => Number(part.trim()))
    .filter((value) => Number.isFinite(value));
}

function integrateRK4(f, x0, tMax, dt, min, max) {
  const points = [{ t: 0, x: x0 }];
  const guardLow = min - Math.abs(max - min) * 0.55 - 1;
  const guardHigh = max + Math.abs(max - min) * 0.55 + 1;
  let t = 0;
  let x = x0;
  const steps = Math.min(25000, Math.ceil(tMax / dt));

  for (let i = 0; i < steps; i += 1) {
    const step = Math.min(dt, tMax - t);
    if (step <= 0) break;
    const k1 = f(x, t);
    const k2 = f(x + (step * k1) / 2, t + step / 2);
    const k3 = f(x + (step * k2) / 2, t + step / 2);
    const k4 = f(x + step * k3, t + step);
    if (![k1, k2, k3, k4].every(Number.isFinite)) break;
    x += (step / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    t += step;
    if (state.preset === "fishing" && x0 >= 0 && x <= 0) {
      points.push({ t, x: 0 });
      break;
    }
    points.push({ t, x });
    if (!Number.isFinite(x) || x < guardLow || x > guardHigh) break;
  }

  return { x0, points };
}

function sampleFunction(f, min, max, count) {
  const values = [];
  for (let i = 0; i <= count; i += 1) {
    const x = min + ((max - min) * i) / count;
    const y = f(x);
    if (Number.isFinite(y)) values.push({ x, y });
  }
  return values;
}

function simulate() {
  try {
    syncStateFromInputs();
    if (state.xMax === state.xMin) throw new Error("El dominio necesita x mín. y x máx. distintos.");
    const f = compileEquation(state.equation, state.params);
    const probe = f((state.xMin + state.xMax) / 2, 0);
    if (!Number.isFinite(probe)) throw new Error("La ecuación no devuelve un valor real en el dominio elegido.");
    state.analysis = buildAnalysis(f);
    els.status.textContent = "Simulado";
    els.status.classList.remove("error");
    renderAll();
  } catch (error) {
    els.status.textContent = "Revisar";
    els.status.classList.add("error");
    els.equilibria.innerHTML = `<div class="eq-row error"><strong>No pude simular la ecuación</strong><p>${escapeHtml(error.message)}</p></div>`;
  }
}

function renderAll() {
  renderMetrics();
  renderEquilibria();
  renderExplanation();
  drawPhase();
  drawTime();
}

function renderMetrics() {
  const { equilibria } = state.analysis;
  const threshold = state.preset === "fishing" ? (state.params.r * state.params.k) / 4 : null;
  const stableCount = equilibria.filter((eq) => eq.nature.key === "stable").length;
  const unstableCount = equilibria.filter((eq) => eq.nature.key === "unstable").length;

  const metrics = [
    {
      label: "Modelo",
      value: PRESETS[state.preset].name,
      note: `dx/dt = ${state.equation}`
    },
    {
      label: "Equilibrios",
      value: `${equilibria.length}`,
      note: `${stableCount} estable(s), ${unstableCount} inestable(s)`
    },
    {
      label: state.preset === "fishing" ? "Umbral h_c" : "Dominio",
      value: state.preset === "fishing" ? numberFormat(threshold) : `[${numberFormat(state.analysis.min)}, ${numberFormat(state.analysis.max)}]`,
      note: state.preset === "fishing" ? "h_c = r k / 4" : "rango de búsqueda de puntos críticos"
    },
    {
      label: "Soluciones",
      value: `${state.analysis.initialConditions.length}`,
      note: `t final = ${numberFormat(state.tMax)}, dt = ${numberFormat(state.dt)}`
    }
  ];

  els.metrics.innerHTML = metrics.map((metric) => `
    <div class="metric">
      <span>${metric.label}</span>
      <strong>${escapeHtml(metric.value)}</strong>
      <small>${escapeHtml(metric.note)}</small>
    </div>
  `).join("");
}

function renderEquilibria() {
  const { equilibria } = state.analysis;
  if (!equilibria.length) {
    els.equilibria.innerHTML = `
      <div class="eq-row semistable">
        <strong>Sin raíces detectadas en el dominio</strong>
        <p>Probá ampliar el intervalo de x o ajustar la ecuación. La búsqueda revisa cambios de signo y valores cercanos a cero.</p>
      </div>
    `;
    return;
  }

  els.equilibria.innerHTML = `<div class="eq-list">${equilibria.map((eq) => `
    <div class="eq-row ${eq.nature.key}">
      <strong>x* = ${numberFormat(eq.x)} · ${eq.nature.label}</strong>
      <p><code>f(x*) = 0</code> y <code>f'(x*) ≈ ${numberFormat(eq.derivative, 3)}</code>.</p>
      <p>${eq.nature.detail}.</p>
    </div>
  `).join("")}</div>`;
}

function renderExplanation() {
  const html = state.preset === "fishing"
    ? fishingExplanation()
    : state.preset === "logistic"
      ? logisticExplanation()
      : state.preset === "verhulst"
        ? verhulstExplanation()
        : customExplanation();
  els.explanation.innerHTML = `<div class="explanation">${html}</div>`;
}

function fishingExplanation() {
  const { r, k, h } = state.params;
  const hc = (r * k) / 4;
  const relation = h < hc ? "menor" : h > hc ? "mayor" : "igual";
  const eqText = state.analysis.equilibria.map((eq) => `x*=${numberFormat(eq.x)} (${eq.nature.label})`).join(", ");
  const lowerEq = state.analysis.equilibria[0];
  const stableEq = state.analysis.equilibria.find((eq) => eq.nature.key === "stable");
  const lambda = lowerEq && stableEq ? (r / k) * (stableEq.x - lowerEq.x) : NaN;
  const x0Rows = state.analysis.initialConditions.map((x0) => {
    const flow = evaluateCurrent(x0);
    return `<li><code>x0=${numberFormat(x0)}</code>: <code>f(x0)=${numberFormat(flow)}</code>, ${fishingOutcomeText(x0, lowerEq, stableEq)}.</li>`;
  }).join("");
  return `
    <div class="formula-box">
      Modelo: <code>dx/dt = r x (1 - x/k) - h</code>. Con r=${numberFormat(r)}, k=${numberFormat(k)}, h=${numberFormat(h)}.
    </div>
    <p>La pesca resta una cantidad constante. El crecimiento logístico máximo ocurre en <code>x = k/2</code>, y allí vale <code>r k / 4</code>. Por eso el umbral es <code>h_c = r k / 4 = ${numberFormat(hc)}</code>.</p>
    <p>Como <code>h</code> es ${relation} que <code>h_c</code>, el modelo ${h < hc ? "tiene dos puntos de equilibrio reales" : h === hc ? "tiene un equilibrio doble no hiperbólico" : "no tiene equilibrio positivo y la extracción supera el máximo crecimiento"}.</p>
    <p>Para este caso: ${eqText || "no se detectaron equilibrios en el dominio actual"}. La derivada particular usada para clasificar es <code>f'(x)=r(1-2x/k)</code>.</p>
    ${lowerEq && stableEq ? `
      <div class="formula-box">
        Forma útil: <code>f(x) = (r/k)(x - ${numberFormat(lowerEq.x)} )(${numberFormat(stableEq.x)} - x)</code>.
        Si <code>${numberFormat(lowerEq.x)} &lt; x0 &lt; ${numberFormat(stableEq.x)}</code>, entonces
        <code>x(t)=(${numberFormat(lowerEq.x)} + C e^(${numberFormat(lambda, 3)}t) · ${numberFormat(stableEq.x)})/(1 + C e^(${numberFormat(lambda, 3)}t))</code>,
        con <code>C=(x0-${numberFormat(lowerEq.x)})/(${numberFormat(stableEq.x)}-x0)</code>.
      </div>
    ` : ""}
    <p>Regla rápida para cambiar <code>x0</code>:</p>
    <ul>${x0Rows}</ul>
  `;
}

function fishingOutcomeText(x0, lowerEq, stableEq) {
  if (!lowerEq || !stableEq) return "revisar con el gráfico porque no hay dos equilibrios positivos";
  if (x0 < lowerEq.x) return `está debajo de ${numberFormat(lowerEq.x)}, por lo tanto baja hacia extinción`;
  if (Math.abs(x0 - lowerEq.x) < NUMERIC.rootMergeTolerance) return `queda sobre el equilibrio inestable ${numberFormat(lowerEq.x)}`;
  if (x0 < stableEq.x) return `está entre los dos equilibrios, por lo tanto sube hacia ${numberFormat(stableEq.x)}`;
  if (Math.abs(x0 - stableEq.x) < NUMERIC.rootMergeTolerance) return `queda sobre el equilibrio estable ${numberFormat(stableEq.x)}`;
  return `está por encima de ${numberFormat(stableEq.x)}, por lo tanto baja hacia ese equilibrio estable`;
}

function logisticExplanation() {
  const { r, k } = state.params;
  return `
    <div class="formula-box">Modelo: <code>dx/dt = r x (1 - x/k)</code>. Con r=${numberFormat(r)}, k=${numberFormat(k)}.</div>
    <p>Los equilibrios esperados son <code>x*=0</code> y <code>x*=k</code>. Si <code>r&gt;0</code>, cero es inestable y la capacidad de carga es estable.</p>
    <p>La solución explícita puede escribirse como <code>x(t)=k/(1+A e^(-rt))</code>, con <code>A=(k-x0)/x0</code> cuando <code>x0&gt;0</code>.</p>
  `;
}

function verhulstExplanation() {
  const { k, n } = state.params;
  return `
    <div class="formula-box">Modelo: <code>dx/dt = k x (n - x)</code>. Con k=${numberFormat(k)}, n=${numberFormat(n)}.</div>
    <p>Representa crecimiento proporcional a la población afectada y a la población restante. Para <code>k&gt;0</code>, <code>x*=0</code> es inestable y <code>x*=n</code> es estable.</p>
    <p>La forma cerrada esperada es <code>P(t)=N/(1+A e^(-Nkt))</code>, consistente con el ejercicio de contagio.</p>
  `;
}

function customExplanation() {
  return `
    <div class="formula-box">Modelo personalizado: <code>dx/dt = ${escapeHtml(state.equation)}</code>.</div>
    <p>El análisis se hace de manera numérica: se buscan raíces de <code>f(x)=0</code>, se aproxima <code>f'(x*)</code> con diferencia central y se clasifica cada punto por la pendiente o por el sentido de las flechas cercanas.</p>
    <ul>
      <li><code>f'(x*) &lt; 0</code>: estable.</li>
      <li><code>f'(x*) &gt; 0</code>: inestable.</li>
      <li><code>f'(x*) = 0</code>: se revisan los signos a izquierda y derecha.</li>
    </ul>
  `;
}

function setupCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: canvas.width / dpr, height: canvas.height / dpr };
}

function drawPhase() {
  if (!state.analysis) return;
  const { ctx, width, height } = setupCanvas(els.phase);
  const compact = width < 520;
  const pad = compact
    ? { left: 42, right: 14, top: 18, bottom: 34 }
    : { left: 58, right: 26, top: 24, bottom: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const { min, max, samples, equilibria } = state.analysis;
  const yValues = samples.map((point) => point.y);
  let yMin = Math.min(...yValues, 0);
  let yMax = Math.max(...yValues, 0);
  const yPad = Math.max(0.5, (yMax - yMin) * 0.18);
  yMin -= yPad;
  yMax += yPad;

  const xToPx = (x) => pad.left + ((x - min) / (max - min)) * plotW;
  const yToPx = (y) => pad.top + (1 - (y - yMin) / (yMax - yMin)) * plotH;
  const zeroY = yToPx(0);

  paintBackground(ctx, width, height);
  drawGrid(ctx, pad, width, height, xToPx, yToPx, min, max, yMin, yMax);

  ctx.beginPath();
  samples.forEach((point, index) => {
    const px = xToPx(point.x);
    const py = yToPx(point.y);
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = COLORS.cyan;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.strokeStyle = "rgba(246, 242, 255, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(pad.left, zeroY);
  ctx.lineTo(width - pad.right, zeroY);
  ctx.stroke();

  drawPhaseIntervals(ctx, xToPx, min, max, equilibria, zeroY, compact);
  equilibria.forEach((eq, index) => {
    drawPhaseIntersection(ctx, xToPx, yToPx, eq, index, zeroY, pad, width, height, compact);
  });

  drawLabel(ctx, "f(x)", pad.left + 6, pad.top + 14, COLORS.cyan);
  if (!compact) {
    drawLabel(ctx, "línea de fase sobre f(x)=0", pad.left + 8, zeroY - 12, COLORS.text);
  }
  drawAxisLabels(ctx, "x", "f(x)", width, height, pad);
}

function drawTime() {
  if (!state.analysis) return;
  const { ctx, width, height } = setupCanvas(els.time);
  const compact = width < 520;
  const pad = compact
    ? { left: 42, right: 12, top: 20, bottom: 34 }
    : { left: 58, right: 22, top: 26, bottom: 50 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const bounds = temporalBounds();
  const yMin = bounds.min;
  const yMax = bounds.max;

  const tToPx = (t) => pad.left + (t / state.tMax) * plotW;
  const xToPy = (x) => pad.top + (1 - (x - yMin) / (yMax - yMin)) * plotH;
  const palette = [COLORS.pink, COLORS.green, COLORS.cyan, COLORS.orange, COLORS.purple, COLORS.yellow];

  paintBackground(ctx, width, height);
  drawTimeGrid(ctx, pad, width, height, tToPx, xToPy, 0, state.tMax, yMin, yMax);

  state.analysis.equilibria.forEach((eq) => {
    if (eq.x < yMin || eq.x > yMax) return;
    const py = xToPy(eq.x);
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = colorForNature(eq.nature.key);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pad.left, py);
    ctx.lineTo(width - pad.right, py);
    ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, compact ? `x* ${numberFormat(eq.x)}` : `x* ${numberFormat(eq.x)}`, pad.left + 6, py - 7, colorForNature(eq.nature.key));
  });

  state.analysis.solutions.forEach((solution, index) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad.left, pad.top, plotW, plotH);
    ctx.clip();
    ctx.beginPath();
    solution.points.forEach((point, pointIndex) => {
      const px = tToPx(point.t);
      const py = xToPy(point.x);
      if (pointIndex === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = palette[index % palette.length];
    ctx.lineWidth = state.analysis.solutions.length === 1 ? 3 : 2.2;
    ctx.stroke();
    ctx.restore();

    const first = solution.points[0];
    if (first && first.x >= yMin && first.x <= yMax) {
      drawDot(ctx, tToPx(first.t), xToPy(first.x), palette[index % palette.length], 4);
      if (!compact) {
        drawLabel(ctx, `x0=${numberFormat(solution.x0)}`, tToPx(first.t) + 8, xToPy(first.x) - 8, palette[index % palette.length]);
      }
    }
  });

  if (state.preset === "fishing") {
    drawFishingTemporalGuides(ctx, tToPx, xToPy, yMin, yMax, pad, width, compact);
  }

  if (state.analysis.solutions.length > 1 && !compact) {
    drawTimeLegend(ctx, state.analysis.solutions, palette, width - pad.right - 126, pad.top + 10);
  } else if (state.analysis.solutions[0]) {
    drawLabel(ctx, `x(0) = ${numberFormat(state.analysis.solutions[0].x0)}`, pad.left + 10, pad.top + 18, COLORS.cyan);
  }
  drawAxisLabels(ctx, "t", "x(t)", width, height, pad);
}

function drawFishingTemporalGuides(ctx, tToPx, xToPy, yMin, yMax, pad, width, compact = false) {
  const lowerEq = state.analysis.equilibria[0];
  const stableEq = state.analysis.equilibria.find((eq) => eq.nature.key === "stable");
  const zeroY = xToPy(0);

  if (0 >= yMin && 0 <= yMax) {
    ctx.strokeStyle = "rgba(246, 242, 255, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad.left, zeroY);
    ctx.lineTo(width - pad.right, zeroY);
    ctx.stroke();
    drawLabel(ctx, compact ? "0" : "0 · extinción", pad.left + 8, zeroY - 7, COLORS.text);
  }

  if (stableEq && !compact) {
    drawLabel(ctx, `${numberFormat(stableEq.x)} · equilibrio estable`, width - pad.right - 190, xToPy(stableEq.x) - 8, COLORS.green);
  }
  if (lowerEq && !compact) {
    drawLabel(ctx, `${numberFormat(lowerEq.x)} · equilibrio inestable`, width - pad.right - 205, xToPy(lowerEq.x) - 8, COLORS.red);
  }
  if (compact && stableEq) drawLabel(ctx, `estable ${numberFormat(stableEq.x)}`, pad.left + 8, xToPy(stableEq.x) - 7, COLORS.green);
  if (compact && lowerEq) drawLabel(ctx, `inestable ${numberFormat(lowerEq.x)}`, pad.left + 8, xToPy(lowerEq.x) - 7, COLORS.red);

  if (compact) return;
  state.analysis.solutions.forEach((solution) => {
    const x0 = solution.x0;
    if (!lowerEq || !stableEq) return;
    if (x0 > lowerEq.x && x0 < stableEq.x) {
      drawArrow(ctx, tToPx(state.tMax * 0.16), xToPy(x0 + 6), tToPx(state.tMax * 0.28), xToPy(Math.min(stableEq.x - 8, x0 + 32)), COLORS.green);
      drawLabel(ctx, "sube al estable", tToPx(state.tMax * 0.29), xToPy(Math.min(stableEq.x - 8, x0 + 32)) - 6, COLORS.green);
    } else if (x0 < lowerEq.x) {
      drawArrow(ctx, tToPx(state.tMax * 0.12), xToPy(Math.max(1, x0 - 1)), tToPx(state.tMax * 0.25), xToPy(1), COLORS.red);
      drawLabel(ctx, "baja a extinción", tToPx(state.tMax * 0.26), xToPy(4), COLORS.red);
    } else if (x0 > stableEq.x) {
      drawArrow(ctx, tToPx(state.tMax * 0.16), xToPy(x0 - 2), tToPx(state.tMax * 0.28), xToPy(stableEq.x + 3), COLORS.green);
      drawLabel(ctx, "baja al estable", tToPx(state.tMax * 0.29), xToPy(stableEq.x + 5), COLORS.green);
    }
  });
}

function temporalBounds() {
  if (state.preset === "fishing" || state.preset === "logistic") {
    const top = Number.isFinite(state.params.k) ? state.params.k : state.analysis.max;
    return { min: Math.min(0, state.analysis.min), max: Math.max(top, state.analysis.max) };
  }
  if (state.preset === "verhulst") {
    const top = Number.isFinite(state.params.n) ? state.params.n : state.analysis.max;
    return { min: Math.min(0, state.analysis.min), max: Math.max(top, state.analysis.max) };
  }

  const values = [
    state.analysis.min,
    state.analysis.max,
    ...state.analysis.equilibria.map((eq) => eq.x),
    ...state.analysis.solutions.flatMap((solution) => solution.points.map((point) => point.x))
  ].filter(Number.isFinite);
  let min = Math.min(...values);
  let max = Math.max(...values);
  const pad = Math.max(1, (max - min) * 0.08);
  min -= pad;
  max += pad;
  return { min, max };
}

function drawPhaseIntervals(ctx, xToPx, min, max, equilibria, axisY, compact = false) {
  const roots = equilibria.map((eq) => eq.x);
  const boundaries = [min, ...roots, max];

  for (let i = 0; i < boundaries.length - 1; i += 1) {
    const left = boundaries[i];
    const right = boundaries[i + 1];
    if (right - left <= Math.abs(max - min) * 0.004) continue;
    const mid = (left + right) / 2;
    const velocity = evaluateCurrent(mid);
    const direction = velocity >= 0 ? 1 : -1;
    const arrowCount = compact ? 1 : Math.max(1, Math.min(3, Math.floor((xToPx(right) - xToPx(left)) / 105)));

    for (let j = 1; j <= arrowCount; j += 1) {
      const center = left + ((right - left) * j) / (arrowCount + 1);
      const len = Math.min((right - left) * 0.22, (max - min) * 0.075);
      const pulse = state.animate ? Math.sin((state.frame / 16) + j) * 4 : 0;
      const x1 = xToPx(center - (direction * len) / 2) + pulse;
      const x2 = xToPx(center + (direction * len) / 2) + pulse;
      drawArrow(ctx, x1, axisY, x2, axisY, velocity >= 0 ? COLORS.green : COLORS.red);
    }

    const sign = compact ? (velocity >= 0 ? "+" : "-") : (velocity >= 0 ? "f(x) > 0" : "f(x) < 0");
    const textX = (xToPx(left) + xToPx(right)) / 2 - 24;
    drawLabel(ctx, sign, textX, axisY - 24, velocity >= 0 ? COLORS.green : COLORS.red);
  }
}

function drawPhaseIntersection(ctx, xToPx, yToPx, eq, index, zeroY, pad, width, height, compact = false) {
  const px = xToPx(eq.x);
  const color = colorForNature(eq.nature.key);
  const labelAbove = index % 2 === 0 || zeroY > height * 0.58;
  const boxW = compact ? 104 : 152;
  const boxH = compact ? 48 : 64;
  const labelY = labelAbove ? Math.max(pad.top + 16, zeroY - (compact ? 72 : 104)) : Math.min(height - pad.bottom - boxH, zeroY + 28);
  const labelX = Math.max(pad.left + 4, Math.min(width - pad.right - boxW, px - boxW / 2));
  const behavior = eq.nature.key === "stable"
    ? "se acerca"
    : eq.nature.key === "unstable"
      ? "se aleja"
      : "semestable";

  ctx.setLineDash([5, 6]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px, pad.top);
  ctx.lineTo(px, height - pad.bottom);
  ctx.stroke();
  ctx.setLineDash([]);

  drawDot(ctx, px, yToPx(0), color, 7);

  const localLen = compact ? 22 : 34;
  const arrowY = zeroY + (compact ? 14 : 18);
  if (eq.nature.key === "stable") {
    drawArrow(ctx, px - localLen, arrowY, px - 8, arrowY, COLORS.green);
    drawArrow(ctx, px + localLen, arrowY, px + 8, arrowY, COLORS.green);
  } else if (eq.nature.key === "unstable") {
    drawArrow(ctx, px - 8, arrowY, px - localLen, arrowY, COLORS.red);
    drawArrow(ctx, px + 8, arrowY, px + localLen, arrowY, COLORS.red);
  } else {
    const leftVelocity = evaluateCurrent(eq.x - state.analysis.span * 0.02);
    const rightVelocity = evaluateCurrent(eq.x + state.analysis.span * 0.02);
    drawArrow(ctx, px - localLen, arrowY, px - localLen + Math.sign(leftVelocity || 1) * 26, arrowY, COLORS.yellow);
    drawArrow(ctx, px + localLen, arrowY, px + localLen + Math.sign(rightVelocity || 1) * 26, arrowY, COLORS.yellow);
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px, labelAbove ? zeroY - 10 : zeroY + 10);
  ctx.lineTo(px, labelAbove ? labelY + boxH - 2 : labelY - 8);
  ctx.stroke();

  ctx.fillStyle = "rgba(18, 15, 24, 0.9)";
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.roundRect(labelX, labelY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = compact ? "700 10px Inter, system-ui, sans-serif" : "700 12px Inter, system-ui, sans-serif";
  ctx.fillText(`x* = ${numberFormat(eq.x)}`, labelX + 10, labelY + 18);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(compact ? eq.nature.label.replace("inestable", "inest.") : eq.nature.label, labelX + 10, labelY + (compact ? 34 : 37));
  ctx.fillStyle = COLORS.muted;
  ctx.font = compact ? "10px Inter, system-ui, sans-serif" : "12px Inter, system-ui, sans-serif";
  if (!compact) ctx.fillText(behavior, labelX + 10, labelY + 54);
}

function paintBackground(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, width, height);
}

function drawGrid(ctx, pad, width, height, xToPx, yToPx, xMin, xMax, yMin, yMax) {
  const compact = width < 520;
  const ticks = compact ? 4 : 5;
  ctx.strokeStyle = COLORS.grid;
  ctx.fillStyle = COLORS.muted;
  ctx.lineWidth = 1;
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.font = compact ? "10px Inter, system-ui, sans-serif" : "12px Inter, system-ui, sans-serif";
  for (let i = 0; i <= ticks; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / ticks;
    const px = xToPx(x);
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, height - pad.bottom);
    ctx.stroke();
    ctx.fillText(numberFormat(x), px - 12, height - pad.bottom + 22);
  }
  for (let i = 0; i <= ticks; i += 1) {
    const y = yMin + ((yMax - yMin) * i) / ticks;
    const py = yToPx(y);
    ctx.beginPath();
    ctx.moveTo(pad.left, py);
    ctx.lineTo(width - pad.right, py);
    ctx.stroke();
    ctx.fillText(numberFormat(y), 10, py + 4);
  }
}

function drawTimeGrid(ctx, pad, width, height, tToPx, xToPy, tMin, tMax, yMin, yMax) {
  const compact = width < 520;
  const ticks = compact ? 4 : 5;
  ctx.strokeStyle = COLORS.grid;
  ctx.fillStyle = COLORS.muted;
  ctx.lineWidth = 1;
  ctx.font = compact ? "10px Inter, system-ui, sans-serif" : "12px Inter, system-ui, sans-serif";
  for (let i = 0; i <= ticks; i += 1) {
    const t = tMin + ((tMax - tMin) * i) / ticks;
    const px = tToPx(t);
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, height - pad.bottom);
    ctx.stroke();
    ctx.fillText(numberFormat(t), px - 10, height - pad.bottom + 24);
  }
  for (let i = 0; i <= ticks; i += 1) {
    const y = yMin + ((yMax - yMin) * i) / ticks;
    const py = xToPy(y);
    ctx.beginPath();
    ctx.moveTo(pad.left, py);
    ctx.lineTo(width - pad.right, py);
    ctx.stroke();
    ctx.fillText(numberFormat(y), 10, py + 4);
  }
}

function evaluateCurrent(x) {
  try {
    const f = compileEquation(state.equation, state.params);
    const value = f(x, 0);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

function drawArrow(ctx, x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 8;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function drawDot(ctx, x, y, color, radius) {
  ctx.fillStyle = color;
  ctx.strokeStyle = "#120f18";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawLabel(ctx, text, x, y, color) {
  ctx.fillStyle = color;
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.fillText(text, x, y);
}

function drawTimeLegend(ctx, solutions, palette, x, y) {
  const rowH = 17;
  const width = 112;
  const height = Math.max(28, solutions.length * rowH + 10);
  ctx.fillStyle = "rgba(18, 15, 24, 0.72)";
  ctx.strokeStyle = "rgba(185, 171, 201, 0.2)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 7);
  ctx.fill();
  ctx.stroke();
  solutions.forEach((solution, index) => {
    const color = palette[index % palette.length];
    const yy = y + 15 + index * rowH;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 9, yy - 4);
    ctx.lineTo(x + 25, yy - 4);
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.font = "11px Inter, system-ui, sans-serif";
    ctx.fillText(`x0=${numberFormat(solution.x0)}`, x + 31, yy);
  });
}

function drawAxisLabels(ctx, xLabel, yLabel, width, height, pad) {
  ctx.fillStyle = COLORS.text;
  ctx.font = "13px Inter, system-ui, sans-serif";
  ctx.fillText(xLabel, width - pad.right - 12, height - 14);
  ctx.save();
  ctx.translate(18, pad.top + 18);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();
}

function colorForNature(key) {
  if (key === "stable") return COLORS.green;
  if (key === "unstable") return COLORS.red;
  if (key === "semistable") return COLORS.yellow;
  return COLORS.purple;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initLinear2dModule() {
  els2d.preset.innerHTML = LINEAR_2D_PRESETS.map((preset) => (
    `<option value="${preset.id}">${escapeHtml(preset.label)}</option>`
  )).join("");
  els2d.preset.value = state2d.preset;
  loadLinear2dPreset(state2d.preset);
}

function loadLinear2dPreset(id) {
  const preset = LINEAR_2D_PRESETS.find((item) => item.id === id) ?? LINEAR_2D_PRESETS[8];
  state2d.preset = preset.id;
  state2d.matrix = [...preset.matrix];
  state2d.range = 4;
  state2d.tMax = 5;
  state2d.dt = 0.025;
  state2d.initial = preset.id === "9"
    ? "3,1; -3,1; 1,3; -1,-3; 2,-2; -2,2"
    : "3,1; -3,1; 1,3; -1,-3";
  sync2dInputsFromState();
  simulateLinear2d();
}

function sync2dInputsFromState() {
  const [a, b, c, d] = state2d.matrix;
  els2d.a.value = a;
  els2d.b.value = b;
  els2d.c.value = c;
  els2d.d.value = d;
  els2d.range.value = state2d.range;
  els2d.tMax.value = state2d.tMax;
  els2d.initial.value = state2d.initial;
}

function sync2dStateFromInputs() {
  state2d.matrix = [
    toNumber(els2d.a.value, state2d.matrix[0]),
    toNumber(els2d.b.value, state2d.matrix[1]),
    toNumber(els2d.c.value, state2d.matrix[2]),
    toNumber(els2d.d.value, state2d.matrix[3])
  ];
  state2d.range = Math.max(1, toNumber(els2d.range.value, state2d.range));
  state2d.tMax = Math.max(NUMERIC.minTime, toNumber(els2d.tMax.value, state2d.tMax));
  state2d.initial = els2d.initial.value;
}

function simulateLinear2d() {
  try {
    sync2dStateFromInputs();
    state2d.analysis = analyzeLinear2d(state2d.matrix);
    state2d.analysis.initials = parse2dInitials(state2d.initial);
    state2d.analysis.trajectories = state2d.analysis.initials.map((point) => ({
      start: point,
      forward: integrateLinear2d(point, state2d.tMax, state2d.dt, state2d.range, 1),
      backward: integrateLinear2d(point, state2d.tMax, state2d.dt, state2d.range, -1)
    }));
    els2d.status.textContent = "Simulado";
    els2d.status.classList.remove("error");
    renderLinear2d();
  } catch (error) {
    els2d.status.textContent = "Revisar";
    els2d.status.classList.add("error");
    els2d.summary.innerHTML = `<div class="eq-row error"><strong>No pude simular el sistema 2D</strong><p>${escapeHtml(error.message)}</p></div>`;
  }
}

function analyzeLinear2d(matrix) {
  const [a, b, c, d] = matrix;
  const trace = a + d;
  const determinant = a * d - b * c;
  const discriminant = trace * trace - 4 * determinant;
  const eigen = eigenData2d(matrix, trace, determinant, discriminant);
  const classification = classifyLinear2d(trace, determinant, discriminant);
  return { matrix, trace, determinant, discriminant, eigen, classification };
}

function eigenData2d(matrix, trace, determinant, discriminant) {
  if (discriminant >= 0) {
    const root = Math.sqrt(Math.max(0, discriminant));
    const l1 = (trace + root) / 2;
    const l2 = (trace - root) / 2;
    return {
      kind: "real",
      values: [l1, l2],
      vectors: [eigenVectorFor(matrix, l1), eigenVectorFor(matrix, l2)]
    };
  }
  return {
    kind: "complex",
    real: trace / 2,
    imag: Math.sqrt(-discriminant) / 2,
    values: []
  };
}

function eigenVectorFor(matrix, lambda) {
  const [a, b, c, d] = matrix;
  let vx;
  let vy;
  if (Math.abs(b) > Math.abs(c)) {
    vx = b;
    vy = lambda - a;
  } else {
    vx = lambda - d;
    vy = c;
  }
  const norm = Math.hypot(vx, vy);
  if (norm < NUMERIC.rootMergeTolerance) return { x: 1, y: 0 };
  return { x: vx / norm, y: vy / norm };
}

function classifyLinear2d(trace, determinant, discriminant) {
  if (Math.abs(determinant) < NUMERIC.rootMergeTolerance) {
    return {
      key: "semistable",
      label: "equilibrios no aislados",
      stability: "depende de la dirección no nula",
      detail: "det(A)=0: aparece una recta de puntos críticos o una dirección neutra"
    };
  }
  if (determinant < 0) {
    return {
      key: "unstable",
      label: "punto silla",
      stability: "inestable",
      detail: "det(A)<0: hay una dirección atractora y otra repulsora"
    };
  }
  if (discriminant > NUMERIC.rootMergeTolerance) {
    return trace < 0
      ? { key: "stable", label: "nodo estable", stability: "estable", detail: "dos autovalores reales negativos" }
      : { key: "unstable", label: "nodo inestable", stability: "inestable", detail: "dos autovalores reales positivos" };
  }
  if (discriminant < -NUMERIC.rootMergeTolerance) {
    if (Math.abs(trace) < NUMERIC.rootMergeTolerance) {
      return { key: "semistable", label: "centro", stability: "estable no asintótico", detail: "autovalores imaginarios puros: órbitas cerradas" };
    }
    return trace < 0
      ? { key: "stable", label: "espiral estable", stability: "estable", detail: "autovalores complejos con parte real negativa" }
      : { key: "unstable", label: "espiral inestable", stability: "inestable", detail: "autovalores complejos con parte real positiva" };
  }
  return trace < 0
    ? { key: "stable", label: "nodo degenerado estable", stability: "estable", detail: "autovalor real doble negativo" }
    : { key: "unstable", label: "nodo degenerado inestable", stability: "inestable", detail: "autovalor real doble positivo" };
}

function parse2dInitials(input) {
  return input.split(";")
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const parts = chunk.split(/[,\s]+/).map(Number).filter(Number.isFinite);
      return parts.length >= 2 ? { x: parts[0], y: parts[1] } : null;
    })
    .filter(Boolean);
}

function vector2d(x, y) {
  const [a, b, c, d] = state2d.matrix;
  return { x: a * x + b * y, y: c * x + d * y };
}

function integrateLinear2d(start, tMax, dt, range, direction) {
  const points = [{ x: start.x, y: start.y }];
  let x = start.x;
  let y = start.y;
  const steps = Math.ceil(tMax / dt);
  const guard = range * 1.35;
  const step = dt * direction;

  for (let i = 0; i < steps; i += 1) {
    const k1 = vector2d(x, y);
    const k2 = vector2d(x + (step * k1.x) / 2, y + (step * k1.y) / 2);
    const k3 = vector2d(x + (step * k2.x) / 2, y + (step * k2.y) / 2);
    const k4 = vector2d(x + step * k3.x, y + step * k3.y);
    x += (step / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x);
    y += (step / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > guard || Math.abs(y) > guard) break;
    points.push({ x, y });
  }
  return points;
}

function renderLinear2d() {
  render2dMetrics();
  render2dSummary();
  render2dExplanation();
  drawLinear2dPhase();
}

function render2dMetrics() {
  const { trace, determinant, discriminant, classification } = state2d.analysis;
  const [a, b, c, d] = state2d.matrix;
  const metrics = [
    { label: "Sistema", value: `x'=${matrixTerm(a, "x", true)}${matrixTerm(b, "y")}`, note: `y'=${matrixTerm(c, "x", true)}${matrixTerm(d, "y")}` },
    { label: "Tipo", value: classification.label, note: classification.stability },
    { label: "Traza / det", value: `${numberFormat(trace)} / ${numberFormat(determinant)}`, note: `Δ=${numberFormat(discriminant)}` },
    { label: "Trayectorias", value: `${state2d.analysis.initials.length}`, note: "con partículas animadas" }
  ];
  els2d.metrics.innerHTML = metrics.map((metric) => `
    <div class="metric">
      <span>${metric.label}</span>
      <strong>${escapeHtml(metric.value)}</strong>
      <small>${escapeHtml(metric.note)}</small>
    </div>
  `).join("");
}

function matrixTerm(value, symbol, first = false) {
  if (Math.abs(value) < NUMERIC.rootMergeTolerance) return first ? "0" : "";
  const sign = value < 0 ? " - " : first ? "" : " + ";
  const abs = Math.abs(value);
  const coefficient = Math.abs(abs - 1) < NUMERIC.rootMergeTolerance ? "" : numberFormat(abs);
  return `${sign}${coefficient}${symbol}`;
}

function render2dSummary() {
  const { eigen, classification } = state2d.analysis;
  const eigenText = eigen.kind === "real"
    ? eigen.values.map((value, index) => `<p><code>λ${index + 1}=${numberFormat(value)}</code>, dirección <code>v${index + 1}=(${numberFormat(eigen.vectors[index].x)}, ${numberFormat(eigen.vectors[index].y)})</code></p>`).join("")
    : `<p><code>λ=${numberFormat(eigen.real)} ± ${numberFormat(eigen.imag)}i</code>. No hay direcciones invariantes reales; el retrato gira alrededor del origen.</p>`;
  els2d.summary.innerHTML = `
    <div class="eq-list">
      <div class="eq-row ${classification.key}">
        <strong>Origen: ${classification.label}</strong>
        <p>${classification.detail}.</p>
        ${eigenText}
      </div>
    </div>
  `;
}

function render2dExplanation() {
  const [a, b, c, d] = state2d.matrix;
  const { trace, determinant, discriminant, classification } = state2d.analysis;
  els2d.explanation.innerHTML = `
    <div class="explanation">
      <div class="formula-box">
        <code>X' = A X</code>, con <code>A = [[${numberFormat(a)}, ${numberFormat(b)}], [${numberFormat(c)}, ${numberFormat(d)}]]</code>.
      </div>
      <p>Se dibujan las nulclinas <code>x'=0</code> y <code>y'=0</code>. Donde ambas se cruzan está el punto crítico; para estos sistemas homogéneos es el origen si <code>det(A)≠0</code>.</p>
      <p>La clasificación sale de <code>tr(A)=${numberFormat(trace)}</code>, <code>det(A)=${numberFormat(determinant)}</code> y <code>Δ=tr²-4det=${numberFormat(discriminant)}</code>: ${classification.label}, ${classification.stability}.</p>
      <p>Las rectas punteadas son direcciones invariantes cuando hay autovectores reales; las trayectorias no las cruzan, se pegan a ellas o se alejan según el signo de cada autovalor.</p>
      <p>En los ejes: sobre <code>y=0</code>, el campo vale <code>(${numberFormat(a)}x, ${numberFormat(c)}x)</code>; sobre <code>x=0</code>, vale <code>(${numberFormat(b)}y, ${numberFormat(d)}y)</code>.</p>
    </div>
  `;
}

function drawLinear2dPhase() {
  if (!state2d.analysis) return;
  const { ctx, width, height } = setupCanvas(els2d.canvas);
  const compact = width < 560;
  const pad = compact
    ? { left: 34, right: 18, top: 18, bottom: 30 }
    : { left: 48, right: 28, top: 26, bottom: 38 };
  const range = state2d.range;
  const xToPx = (x) => pad.left + ((x + range) / (2 * range)) * (width - pad.left - pad.right);
  const yToPx = (y) => pad.top + (1 - (y + range) / (2 * range)) * (height - pad.top - pad.bottom);

  paintBackground(ctx, width, height);
  draw2dGrid(ctx, xToPx, yToPx, range, pad, width, height, compact);
  draw2dVectorField(ctx, xToPx, yToPx, range, compact);
  draw2dNullclines(ctx, xToPx, yToPx, range, compact);
  draw2dInvariantDirections(ctx, xToPx, yToPx, range, compact);
  draw2dTrajectories(ctx, xToPx, yToPx, compact);
  drawDot(ctx, xToPx(0), yToPx(0), colorForNature(state2d.analysis.classification.key), compact ? 5 : 6);
  drawLabel(ctx, compact ? "0" : "origen", xToPx(0) + 8, yToPx(0) - 8, COLORS.text);
  drawLabel(ctx, "x", width - pad.right - 10, yToPx(0) + 18, COLORS.text);
  drawLabel(ctx, "y", xToPx(0) + 8, pad.top + 14, COLORS.text);
}

function draw2dGrid(ctx, xToPx, yToPx, range, pad, width, height, compact = false) {
  ctx.strokeStyle = COLORS.grid;
  ctx.fillStyle = COLORS.muted;
  ctx.lineWidth = 1;
  ctx.font = compact ? "10px Inter, system-ui, sans-serif" : "12px Inter, system-ui, sans-serif";
  const gridStep = compact ? 2 : 1;
  for (let i = -range; i <= range; i += gridStep) {
    const px = xToPx(i);
    const py = yToPx(i);
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, height - pad.bottom);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pad.left, py);
    ctx.lineTo(width - pad.right, py);
    ctx.stroke();
    if (i !== 0) {
      ctx.fillText(numberFormat(i), px - 5, yToPx(0) + 18);
      ctx.fillText(numberFormat(i), xToPx(0) + 8, py + 4);
    }
  }
  ctx.strokeStyle = COLORS.axis;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(pad.left, yToPx(0));
  ctx.lineTo(width - pad.right, yToPx(0));
  ctx.moveTo(xToPx(0), pad.top);
  ctx.lineTo(xToPx(0), height - pad.bottom);
  ctx.stroke();
}

function draw2dVectorField(ctx, xToPx, yToPx, range, compact = false) {
  const density = compact ? 9 : 15;
  const step = (2 * range) / (density - 1);
  for (let ix = 0; ix < density; ix += 1) {
    for (let iy = 0; iy < density; iy += 1) {
      const x = -range + ix * step;
      const y = -range + iy * step;
      const v = vector2d(x, y);
      const norm = Math.hypot(v.x, v.y);
      if (norm < NUMERIC.rootMergeTolerance) continue;
      const px = xToPx(x);
      const py = yToPx(y);
      const pulse = state2d.animate ? 1 + 0.12 * Math.sin(state2d.frame / 16 + ix + iy) : 1;
      const length = (compact ? 10 : 14) * pulse;
      drawArrow(ctx, px - (v.x / norm) * length * 0.45, py + (v.y / norm) * length * 0.45, px + (v.x / norm) * length * 0.55, py - (v.y / norm) * length * 0.55, "rgba(139, 233, 253, 0.58)");
    }
  }
}

function draw2dNullclines(ctx, xToPx, yToPx, range, compact = false) {
  const [a, b, c, d] = state2d.matrix;
  drawLineEquation(ctx, a, b, range, xToPx, yToPx, COLORS.pink, compact ? "x'=0" : "x'=0");
  drawLineEquation(ctx, c, d, range, xToPx, yToPx, COLORS.yellow, compact ? "y'=0" : "y'=0");
}

function drawLineEquation(ctx, a, b, range, xToPx, yToPx, color, label) {
  const clipped = lineSquareIntersections(a, b, range);
  if (clipped.length < 2) return;
  ctx.setLineDash([8, 7]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(xToPx(clipped[0].x), yToPx(clipped[0].y));
  ctx.lineTo(xToPx(clipped[1].x), yToPx(clipped[1].y));
  ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(ctx, label, xToPx(clipped[1].x) - 42, yToPx(clipped[1].y) - 8, color);
}

function lineSquareIntersections(a, b, range) {
  const points = [];
  const pushPoint = (x, y) => {
    if (x < -range - NUMERIC.rootMergeTolerance || x > range + NUMERIC.rootMergeTolerance) return;
    if (y < -range - NUMERIC.rootMergeTolerance || y > range + NUMERIC.rootMergeTolerance) return;
    if (!points.some((point) => Math.hypot(point.x - x, point.y - y) < NUMERIC.rootMergeTolerance)) {
      points.push({ x: Math.max(-range, Math.min(range, x)), y: Math.max(-range, Math.min(range, y)) });
    }
  };

  if (Math.abs(b) > NUMERIC.rootMergeTolerance) {
    pushPoint(-range, -(a * -range) / b);
    pushPoint(range, -(a * range) / b);
  }
  if (Math.abs(a) > NUMERIC.rootMergeTolerance) {
    pushPoint(-(b * -range) / a, -range);
    pushPoint(-(b * range) / a, range);
  }
  return points.slice(0, 2);
}

function draw2dInvariantDirections(ctx, xToPx, yToPx, range, compact = false) {
  const { eigen } = state2d.analysis;
  if (eigen.kind !== "real") return;
  eigen.vectors.forEach((vector, index) => {
    const color = index === 0 ? COLORS.green : COLORS.orange;
    const scale = range / Math.max(Math.abs(vector.x), Math.abs(vector.y), NUMERIC.rootMergeTolerance);
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(xToPx(-vector.x * scale), yToPx(-vector.y * scale));
    ctx.lineTo(xToPx(vector.x * scale), yToPx(vector.y * scale));
    ctx.stroke();
    ctx.setLineDash([]);
    if (!compact) {
      drawLabel(ctx, `v${index + 1}`, xToPx(vector.x * scale * 0.82), yToPx(vector.y * scale * 0.82), color);
    }
  });
}

function draw2dTrajectories(ctx, xToPx, yToPx, compact = false) {
  const palette = [COLORS.purple, COLORS.green, COLORS.pink, COLORS.orange, COLORS.cyan, COLORS.yellow];
  const trajectories = compact ? state2d.analysis.trajectories.slice(0, 4) : state2d.analysis.trajectories;
  trajectories.forEach((trajectory, index) => {
    const color = palette[index % palette.length];
    const points = [...trajectory.backward].reverse().concat(trajectory.forward.slice(1));
    ctx.strokeStyle = color;
    ctx.lineWidth = compact ? 1.9 : 2.1;
    ctx.beginPath();
    points.forEach((point, pointIndex) => {
      const px = xToPx(point.x);
      const py = yToPx(point.y);
      if (pointIndex === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    drawDot(ctx, xToPx(trajectory.start.x), yToPx(trajectory.start.y), color, compact ? 3 : 4);
    if (!compact) {
      drawLabel(ctx, `(${numberFormat(trajectory.start.x)},${numberFormat(trajectory.start.y)})`, xToPx(trajectory.start.x) + 6, yToPx(trajectory.start.y) - 6, color);
    }
    if (trajectory.forward.length > 4) {
      const animatedIndex = state2d.animate
        ? Math.floor((state2d.frame * 2 + index * 17) % trajectory.forward.length)
        : trajectory.forward.length - 1;
      const point = trajectory.forward[animatedIndex];
      drawDot(ctx, xToPx(point.x), yToPx(point.y), color, 5);
    }
  });
}

function animationLoop() {
  state.frame += 1;
  state2d.frame += 1;
  if (state.animate && state.analysis) drawPhase();
  if (state2d.animate && state2d.analysis) drawLinear2dPhase();
  requestAnimationFrame(animationLoop);
}

els.preset.addEventListener("change", () => loadPreset(els.preset.value));
els.run.addEventListener("click", simulate);
els.animate.addEventListener("change", () => {
  state.animate = els.animate.checked;
  drawPhase();
});
[els.equation, els.xMin, els.xMax, els.tMax, els.dt, els.initial].forEach((input) => {
  input.addEventListener("input", simulate);
});
els2d.preset.addEventListener("change", () => loadLinear2dPreset(els2d.preset.value));
els2d.run.addEventListener("click", simulateLinear2d);
els2d.animate.addEventListener("change", () => {
  state2d.animate = els2d.animate.checked;
  drawLinear2dPhase();
});
[els2d.a, els2d.b, els2d.c, els2d.d, els2d.range, els2d.tMax, els2d.initial].forEach((input) => {
  input.addEventListener("input", simulateLinear2d);
});
window.addEventListener("resize", () => {
  renderAll();
  renderLinear2d();
});

loadPreset("fishing");
initLinear2dModule();
requestAnimationFrame(animationLoop);
