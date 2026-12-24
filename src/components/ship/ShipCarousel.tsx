import { useEffect, useRef } from "react";
import { SHIP } from "../../data/ship";
import { useLang } from "../../lib/i18n";
import "./ShipCarousel.css";

const GAP = 28;
const tira = (id: string) => `/ship/${id}-tira.webp`;
const cuadrada = (id: string) => `/ship/${id}-cuadrado.webp`;

const HINT = {
  en: { open: "Click: square version · drag to browse", close: "Click or Esc: back to the strip" },
  es: { open: "Clic: versión cuadrada · arrastra para recorrer", close: "Clic o Esc: volver a la tira" },
};

/**
 * The pieces move with a spring (not CSS transitions) so dragging, wheel and
 * clicks share one position. With WebGL the canvas draws them and adds a
 * glitch that grows with the speed.
 */
export default function ShipCarousel() {
  const lang = useLang();
  const escenaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const escena = escenaRef.current!;
    const pista = escena.querySelector<HTMLDivElement>(".ship-pista")!;
    const info = escena.parentElement!.querySelector<HTMLDivElement>(".ship-info")!;
    const piezas = [...pista.querySelectorAll<HTMLButtonElement>(".ship-pieza")];
    const botones = [...escena.parentElement!.querySelectorAll<HTMLButtonElement>(".ship-puntos button")];
    const anterior = escena.querySelector<HTMLButtonElement>(".ship-anterior")!;
    const siguiente = escena.querySelector<HTMLButtonElement>(".ship-siguiente")!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ultimo = SHIP.length - 1;

    let actual = 0, abierta = false, anchoTira = 96, anchoAbierta = 720;
    let x = 0, objetivo = 0, vel = 0, xPrevio = 0, pulso = 0, fuerza = 0.45; // dragging glitches hard, programmatic moves softly
    let arrastre: { x0: number; p0: number; t: number; ultX: number; v: number } | null = null;
    let movio = false, raf = 0, ruedaFin = 0;

    const centroDe = (i: number) => i * (anchoTira + GAP) + (abierta && i === actual ? anchoAbierta : anchoTira) / 2;

    function mostrar(i: number) {
      actual = Math.min(ultimo, Math.max(0, i));
      const p = SHIP[actual];
      piezas.forEach((el, k) => {
        const abre = abierta && k === actual;
        el.setAttribute("aria-current", String(k === actual));
        el.classList.toggle("abierta", abre);
        el.setAttribute("aria-expanded", String(abre));
        if (abre) {
          const c = el.querySelector<HTMLImageElement>(".cuadrada")!;
          if (!c.getAttribute("src")) c.src = c.dataset.src!;
        }
      });
      botones.forEach((b, k) => b.setAttribute("aria-current", String(k === actual)));
      objetivo = escena.clientWidth / 2 - centroDe(actual);
      info.innerHTML = `<b>${p.name}</b><span>${p.copy[lang].kind}</span><span>${abierta ? HINT[lang].close : HINT[lang].open}</span>`;
      anterior.disabled = actual === 0;
      siguiente.disabled = actual === ultimo;
    }
    function masCercana() {
      const c = escena.clientWidth / 2 - x;
      let mejor = 0, d = 1e9;
      piezas.forEach((el, i) => {
        const e = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c);
        if (e < d) { d = e; mejor = i; }
      });
      return mejor;
    }
    function medir() {
      const alto = Math.min(720, escena.clientHeight - 48);
      anchoTira = (alto * 96) / 720;
      anchoAbierta = Math.min(alto, escena.clientWidth - 120);
      escena.style.setProperty("--alto", `${alto}px`);
      escena.style.setProperty("--ancho-tira", `${anchoTira}px`);
      escena.style.setProperty("--ancho-abierta", `${anchoAbierta}px`);
      mostrar(actual);
    }

    // ---------- drag (mouse, touch) and wheel ----------
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest(".ship-flecha")) return;
      arrastre = { x0: e.clientX, p0: x, t: performance.now(), ultX: e.clientX, v: 0 };
      movio = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!arrastre) return;
      const dx = e.clientX - arrastre.x0;
      if (!movio && Math.abs(dx) > 6) { movio = true; fuerza = 1; escena.classList.add("arrastrando"); }
      if (!movio) return;
      const ahora = performance.now(), dt = Math.max(1, ahora - arrastre.t);
      arrastre.v = 0.8 * arrastre.v + 0.2 * (((e.clientX - arrastre.ultX) / dt) * 16);
      arrastre.t = ahora;
      arrastre.ultX = e.clientX;
      const min = escena.clientWidth / 2 - centroDe(ultimo), max = escena.clientWidth / 2 - centroDe(0);
      let n = arrastre.p0 + dx;
      if (n > max) n = max + (n - max) * 0.35; // elastic edge
      if (n < min) n = min + (n - min) * 0.35;
      x = objetivo = n;
    };
    const onUp = () => {
      if (!arrastre) return;
      if (movio) { const real = x; x += arrastre.v * 10; const i = masCercana(); x = real; mostrar(i); } // project the inertia, then snap
      arrastre = null;
      escena.classList.remove("arrastrando");
    };
    const onClick = (e: MouseEvent) => {
      if (movio) { e.stopPropagation(); movio = false; return; } // it was a drag, not a click
      const b = (e.target as Element).closest<HTMLButtonElement>(".ship-pieza");
      if (!b) return;
      const i = Number(b.dataset.i);
      abierta = i === actual ? !abierta : true;
      pulso = 0.55;
      mostrar(i);
    };
    const onWheel = (e: WheelEvent) => {
      // Only horizontal wheel moves the carousel; vertical keeps scrolling the page.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      x -= e.deltaX * 0.9; objetivo = x; fuerza = 1;
      clearTimeout(ruedaFin);
      ruedaFin = window.setTimeout(() => mostrar(masCercana()), 140);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") mostrar(actual - 1);
      if (e.key === "ArrowRight") mostrar(actual + 1);
      if (e.key === "Escape" && abierta) { abierta = false; mostrar(actual); }
    };
    const onPunto = (e: Event) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("button");
      if (b) { pulso = 0.35; mostrar(Number(b.dataset.i)); }
    };
    const puntos = escena.parentElement!.querySelector(".ship-puntos")!;
    anterior.onclick = () => { pulso = 0.35; mostrar(actual - 1); };
    siguiente.onclick = () => { pulso = 0.35; mostrar(actual + 1); };
    escena.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    pista.addEventListener("click", onClick, true);
    escena.addEventListener("wheel", onWheel, { passive: false });
    escena.addEventListener("keydown", onKey);
    puntos.addEventListener("click", onPunto);
    addEventListener("resize", medir);

    // ---------- WebGL: draws the pieces and glitches them by speed ----------
    const canvas = escena.querySelector("canvas")!;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    let dibujar: (tiempo: number, v: number) => void = () => {};
    if (gl && !quieto) {
      const vs = `attribute vec2 p;uniform vec4 r;varying vec2 uv;void main(){uv=p;gl_Position=vec4(r.x+p.x*r.z,r.y-p.y*r.w,0,1);}`;
      const fs = `precision highp float;varying vec2 uv;
      uniform sampler2D a,b;uniform float mezcla,alfa,g,t,dir,qa,taA,taB,radio;uniform vec2 tam;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      vec2 cubre(vec2 u,float ta){float s=qa/ta;return s>1.?vec2(u.x,.5+(u.y-.5)/s):vec2(.5+(u.x-.5)*s,u.y);}
      vec3 col(vec2 u){return mix(texture2D(a,cubre(u,taA)).rgb,texture2D(b,cubre(u,taB)).rgb,mezcla);}
      void main(){
        vec2 u=uv;float f=floor(t*18.);
        float banda=floor(uv.y*(14.+10.*h(vec2(f,1.))));
        float r=h(vec2(banda,f));
        u.x+=step(.72,r)*(r-.72)*.45*g*dir;
        u.x+=(h(vec2(floor(uv.y*tam.y*.5),f))-.5)*.006*g;
        float s=.018*g*dir;
        vec3 c=vec3(col(u+vec2(s,0)).r,col(u).g,col(u-vec2(s,0)).b);
        c*=1.-.14*g*step(.5,fract(gl_FragCoord.y*.5));
        c=mix(c,vec3(h(uv*tam+t)),.06*g*step(.93,h(vec2(banda,f+7.))));
        vec2 px=uv*tam,q=abs(px-tam*.5)-tam*.5+radio;
        float m=clamp(radio-length(max(q,0.))-min(max(q.x,q.y),0.)+.5,0.,1.);
        gl_FragColor=vec4(c,1.)*alfa*m;
      }`;
      const sh = (tipo: number, src: string) => {
        const s = gl.createShader(tipo)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        escena.classList.add("ship-gl");
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const U: Record<string, WebGLUniformLocation | null> = {};
        ["a", "b", "mezcla", "alfa", "g", "t", "dir", "qa", "taA", "taB", "radio", "tam", "r"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
        gl.uniform1i(U.a, 0);
        gl.uniform1i(U.b, 1);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const vacia = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, vacia);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
        const texturas = new Map<string, { t: WebGLTexture | null; ta: number }>();
        const textura = (img: HTMLImageElement) => {
          // uploaded once the image has loaded
          if (!img.getAttribute("src") || !img.complete || !img.naturalWidth) return null;
          let tx = texturas.get(img.src);
          if (tx) return tx;
          tx = { t: gl.createTexture(), ta: img.naturalWidth / img.naturalHeight };
          gl.bindTexture(gl.TEXTURE_2D, tx.t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          texturas.set(img.src, tx);
          return tx;
        };
        let glitch = 0;
        dibujar = (tiempo, v) => {
          const dpr = Math.min(2, devicePixelRatio || 1), W = escena.clientWidth, H = escena.clientHeight;
          if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
          }
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          glitch += (Math.min(1, Math.abs(v) / 38 + pulso) - glitch) * 0.25;
          pulso *= 0.9;
          const e = escena.getBoundingClientRect();
          gl.uniform1f(U.t, tiempo / 1000);
          gl.uniform1f(U.dir, v < 0 ? -1 : 1);
          gl.uniform1f(U.radio, 8 * dpr);
          piezas.forEach((el) => {
            const rc = el.getBoundingClientRect();
            if (rc.right < e.left || rc.left > e.right) return;
            const cuad = el.querySelector<HTMLImageElement>(".cuadrada")!;
            const A = textura(el.querySelector<HTMLImageElement>(".tira")!);
            if (!A) return;
            const B = textura(cuad);
            const op = Number(getComputedStyle(el).opacity), mz = B ? Number(getComputedStyle(cuad).opacity) : 0;
            const g = glitch * (el.getAttribute("aria-current") === "true" ? 1 : 0.7);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, A.t);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, B ? B.t : vacia);
            gl.uniform1f(U.taA, A.ta);
            gl.uniform1f(U.taB, B ? B.ta : 1);
            gl.uniform1f(U.mezcla, mz);
            gl.uniform1f(U.alfa, op);
            gl.uniform1f(U.g, g);
            gl.uniform1f(U.qa, rc.width / rc.height);
            gl.uniform2f(U.tam, rc.width * dpr, rc.height * dpr);
            gl.uniform4f(U.r, ((rc.left - e.left) / W) * 2 - 1, 1 - ((rc.top - e.top) / H) * 2, (rc.width / W) * 2, (rc.height / H) * 2);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          });
        };
      }
    }

    // ---------- loop ----------
    const cuadro = (tiempo: number) => {
      if (!arrastre || !movio) x += quieto ? objetivo - x : (objetivo - x) * 0.14; // soft spring toward the piece
      if (Math.abs(objetivo - x) < 0.05) x = objetivo;
      pista.style.transform = `translate(${x}px,-50%)`;
      vel = x - xPrevio; // includes what the pointer moved between frames
      xPrevio = x;
      if (!arrastre && Math.abs(vel) < 0.3) fuerza = 0.45;
      dibujar(tiempo, vel * fuerza);
      raf = requestAnimationFrame(cuadro);
    };
    medir();
    x = xPrevio = objetivo;
    raf = requestAnimationFrame(cuadro);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(ruedaFin);
      escena.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      pista.removeEventListener("click", onClick, true);
      escena.removeEventListener("wheel", onWheel);
      escena.removeEventListener("keydown", onKey);
      puntos.removeEventListener("click", onPunto);
      removeEventListener("resize", medir);
    };
  }, [lang]);

  return (
    <div className="w-full">
      <div ref={escenaRef} className="ship-escena" tabIndex={0} aria-roledescription="carousel" aria-label={lang === "es" ? "Proyectos en curso" : "Projects in progress"}>
        <canvas aria-hidden="true" />
        <button className="ship-flecha ship-anterior" aria-label={lang === "es" ? "Anterior" : "Previous"}>←</button>
        <div className="ship-pista">
          {SHIP.map((p, i) => (
            <button key={p.id} className="ship-pieza" style={{ "--n": i } as React.CSSProperties} data-i={i} aria-label={p.name} aria-expanded="false">
              <img className="tira" src={tira(p.id)} alt={p.name} draggable={false} />
              <img className="cuadrada" data-src={cuadrada(p.id)} alt="" draggable={false} />
            </button>
          ))}
        </div>
        <button className="ship-flecha ship-siguiente" aria-label={lang === "es" ? "Siguiente" : "Next"}>→</button>
      </div>
      <div className="ship-pie font-mono text-sm">
        <div className="ship-info" aria-live="polite" />
        <div className="ship-puntos" role="tablist">
          {SHIP.map((p, i) => (
            <button key={p.id} role="tab" data-i={i} aria-label={p.name}>{p.name[0]}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
