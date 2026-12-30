// Toy colours and the painted rickshaw flower, for flat canvases and 3D alike. Nothing here loads three.js.
export const C = {
  ink: '#12282b', white: '#fffaf0', yolk: '#ffbe1a', pink: '#f02d7d', red: '#e2331c', orange: '#ff7a1f',
  green: '#0c8a5b', teal: '#0c7f8c', sky: '#8fd6ef', wood: '#e0a968',
};
/** The layered flower painted on rickshaw panels. */
export function flower(c: CanvasRenderingContext2D, x: number, y: number, r: number, colors = [C.pink, C.white, C.yolk]) {
  colors.forEach((color, k) => {
    const rr = r * (1 - k * 0.3), n = 10 - k * 2;
    c.fillStyle = color;
    for (let i = 0; i < n; i++) {
      c.save();
      c.translate(x, y);
      c.rotate((i / n) * Math.PI * 2 + k * 0.3);
      c.beginPath();
      c.ellipse(0, -rr * 0.6, rr * 0.24, rr * 0.42, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
  c.fillStyle = C.red;
  c.beginPath();
  c.arc(x, y, r * 0.17, 0, Math.PI * 2);
  c.fill();
}
