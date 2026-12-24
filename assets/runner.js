/* =============================================================================
   PyVenture · Pyodide runner (clean, single-source-of-truth pattern)
   ============================================================================
   Critical fixes for the previously-broken "Ejecutar" button:
   - loadPyodide() is awaited once, cached in a single Promise.
   - stdout/stderr are captured with pyodide.setStdout({batched}).
   - input() is replaced BEFORE user code runs with a non-blocking JS-backed
     function that pops from a JS array (`_INPUTS_JS`).  No more frozen UI.
   - All Python code is run via py.runPythonAsync so the UI stays responsive.
   - Each check runs in an ISOLATED Python namespace so user defines are
     visible to the check (no global pollution between lessons).
   ===========================================================================*/
(function(){

  let bootPromise = null;
  function bootPyodide(){
    if (bootPromise) return bootPromise;
    bootPromise = (async () => {
      const py = await globalThis.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",
      });
      // Shared helpers injectable into every per-check namespace
      await py.runPythonAsync(`
import sys, io, json
def _reset_io():
    global _OUT
    _OUT = io.StringIO()
    sys.stdout = _OUT
    sys.stderr = _OUT
_reset_io()
def _print(s):
    print(str(s))
`);
      return py;
    })();
    return bootPromise;
  }

  /* ---- helpers ---- */
  function silentStd(py){
    py.setStdout({ batched: ()=>{} });
    py.setStderr({ batched: ()=>{} });
  }

  /* ---- USER RUN (the Run button) ---- */
  async function run(userCode, inputs){
    const py = await bootPyodide();
    await py.runPythonAsync("_reset_io()");
    py.globals.set("_INPUTS_JS", py.toPy(inputs || []));
    await py.runPythonAsync(`
def input(prompt=""):
    # Non-blocking: prompt goes straight to _OUT, value pops from JS queue.
    if prompt:
        print(prompt, end="")
    if not _INPUTS_JS:
        return ""
    return _INPUTS_JS.pop(0)
`);
    try {
      await py.runPythonAsync(userCode);
      const output = await py.runPythonAsync("_OUT.getvalue()");
      return { ok: true, output };
    } catch (e) {
      const output = await py.runPythonAsync("_OUT.getvalue()");
      return { ok: false, output, error: String(e.message || e) };
    } finally {
      silentStd(py);
    }
  }

  /* ---- CHECK RUN ---- */
  /* Everything runs inside one Python script that uses exec() so the check
     code sees the user's defines.  inputs/setting up _INPUTS is handled in
     the APP layer (it parses c.setup) so the runner stays dumb. */
  async function runCheck(setupPy, checkPy, inputs, userCode){
    const py = await bootPyodide();
    await py.runPythonAsync("_reset_io()");

    py.globals.set("_USER_CODE",  userCode || "");
    py.globals.set("_INPUTS_JS",  py.toPy(inputs || []));
    py.globals.set("_SETUP_PY",   setupPy || "");
    py.globals.set("_CHECK_PY",   checkPy || "");

    try {
      await py.runPythonAsync(`
# ── isolated namespace ─────────────────────────────────────────────────────
_NS = {}
# Bind queued input before running the learner's code so input() never falls
# through to Pyodide's unsupported interactive stdin implementation.
def _input_fn(prompt=""):
    if prompt:
        print(prompt, end="")
    if not _INPUTS_JS:
        return ""
    return _INPUTS_JS.pop(0)
_NS["input"] = _input_fn
try:
    exec(_USER_CODE, _NS)
except Exception as _uerr:
    print(f"FAIL:error_usuario {_uerr}")

_PV_RESULT = _OUT.getvalue()
_NS["_print"]   = _print
_NS["_OUT"]     = _OUT
_NS["_INPUTS"]  = _INPUTS_JS

# Optional setup snippet (rarely used)
if _SETUP_PY.strip():
    try:
        exec(_SETUP_PY, _NS)
    except Exception as _se:
        print(f"FAIL:setup {_se}")

# Pre-bind globals for the check so it has access to _OUT, _print, _INPUTS
_NS["_INPUTS_JS"] = _INPUTS_JS
_NS["globals"]   = _NS  # let checks inspect the learner namespace

# ── run the check ─────────────────────────────────────────────────────────
try:
    exec(_CHECK_PY, _NS)
except Exception as _cerr:
    print(f"FAIL:check {_cerr}")
`);
    } finally {
      silentStd(py);
    }
    const text = await py.runPythonAsync("_OUT.getvalue()");
    const lines = text.split("\n").map(l => l.trim()).filter(l => l);
    if (!lines.length) return { ok:false, detail:"sin_salida" };
    const last = lines[lines.length-1];
    // Acceptable pass: exact "OK"
    const executionFailed = lines.some(line => /^FAIL:(error_usuario|setup|check)\b/.test(line));
    const ok = last === "OK" && !executionFailed;
    return { ok, output: await py.runPythonAsync("_PV_RESULT"), detail: ok ? "OK" : (lines.find(line => /^FAIL:(error_usuario|setup|check)\b/.test(line)) || last) };
  }

  globalThis.PyRunner = { run, runCheck, boot: bootPyodide };
})();
