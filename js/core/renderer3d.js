// ScienceLab 9 – Lightweight High-DPI 3D Canvas Renderer (zero external dependencies)
// Supports perspective projection, orbit drag, wheel zoom, Phong-shaded spheres & cylindrical bonds.
window.ScienceLab = window.ScienceLab || {};

ScienceLab.renderer3d = (function () {
  function rotatePoint(p, rx, ry) {
    // Rotate around Y then X
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = p.x * cy + p.z * sy;
    const z1 = -p.x * sy + p.z * cy;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = p.y * cx - z1 * sx;
    const z2 = p.y * sx + z1 * cx;
    return { x: x1, y: y2, z: z2 };
  }

  function shadeColor(hex, factor) {
    const clean = hex.replace('#', '');
    const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${r},${g},${b})`;
  }

  function attachOrbitControls(canvas, state, onChange) {
    let dragging = false;
    let lastX = 0, lastY = 0;

    const getPos = (e) => {
      if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      return { x: e.clientX, y: e.clientY };
    };

    const down = (e) => {
      dragging = true;
      const pos = getPos(e);
      lastX = pos.x; lastY = pos.y;
      state.userDragging = true;
    };
    const move = (e) => {
      if (!dragging) return;
      const pos = getPos(e);
      const dx = pos.x - lastX;
      const dy = pos.y - lastY;
      lastX = pos.x; lastY = pos.y;
      state.rotY += dx * 0.011;
      state.rotX = Math.max(-1.45, Math.min(1.45, state.rotX + dy * 0.011));
      if (onChange) onChange();
    };
    const up = () => { dragging = false; state.userDragging = false; };
    const wheel = (e) => {
      e.preventDefault();
      state.zoom = Math.max(0.55, Math.min(2.1, state.zoom - e.deltaY * 0.001));
      if (onChange) onChange();
    };

    canvas.addEventListener('mousedown', down);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    canvas.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', up);
    canvas.addEventListener('wheel', wheel, { passive: false });

    return () => {
      canvas.removeEventListener('mousedown', down);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      canvas.removeEventListener('touchstart', down);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
      canvas.removeEventListener('wheel', wheel);
    };
  }

  function renderScene(ctx, w, h, scene, state) {
    ctx.clearRect(0, 0, w, h);
    const fov = 560 * state.zoom;
    const camZ = state.camZ || 6.5;
    const scaleBase = (Math.min(w, h) / 420) * (state.unitScale || 85);

    const project = (pt) => {
      const rp = rotatePoint(pt, state.rotX, state.rotY);
      const zDist = Math.max(1.2, camZ - rp.z);
      const persp = fov / (fov + (camZ - rp.z) * 58);
      return {
        sx: w / 2 + rp.x * scaleBase * persp,
        sy: h / 2 - rp.y * scaleBase * persp,
        z: rp.z,
        persp,
        zDist
      };
    };

    const projAtoms = scene.atoms.map((a, i) => ({
      ...a,
      index: i,
      p: project(a)
    }));

    const drawList = [];

    // Bonds
    (scene.bonds || []).forEach((b) => {
      const a1 = projAtoms[b.from];
      const a2 = projAtoms[b.to];
      if (!a1 || !a2) return;
      drawList.push({
        type: 'bond',
        z: (a1.p.z + a2.p.z) / 2 - 0.02,
        a1,
        a2,
        order: b.order || 1,
        dashed: !!b.dashed,
        color: b.color || '#94a3b8'
      });
    });

    // Spheres / Atoms
    projAtoms.forEach((a) => {
      drawList.push({ type: 'atom', z: a.p.z, a });
    });

    // Depth sort back-to-front
    drawList.sort((x, y) => x.z - y.z);

    drawList.forEach((item) => {
      if (item.type === 'bond') {
        const { a1, a2, order, dashed, color } = item;
        const dx = a2.p.sx - a1.p.sx;
        const dy = a2.p.sy - a1.p.sy;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const avgPersp = (a1.p.persp + a2.p.persp) / 2;
        const lineW = (dashed ? 2.4 : 6.2) * avgPersp * (state.bondScale || 1);

        const drawBondLine = (ox, oy) => {
          ctx.save();
          if (dashed) ctx.setLineDash([5, 5]);
          const grad = ctx.createLinearGradient(a1.p.sx + ox, a1.p.sy + oy, a2.p.sx + ox, a2.p.sy + oy);
          grad.addColorStop(0, dashed ? color : shadeColor(a1.color || '#cbd5e1', 0.85));
          grad.addColorStop(0.5, color);
          grad.addColorStop(1, dashed ? color : shadeColor(a2.color || '#cbd5e1', 0.85));
          ctx.strokeStyle = grad;
          ctx.lineWidth = lineW;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a1.p.sx + ox, a1.p.sy + oy);
          ctx.lineTo(a2.p.sx + ox, a2.p.sy + oy);
          ctx.stroke();
          ctx.restore();
        };

        if (order === 2) {
          const off = 5.5 * avgPersp;
          drawBondLine(nx * off, ny * off);
          drawBondLine(-nx * off, -ny * off);
        } else if (order === 3) {
          const off = 7.5 * avgPersp;
          drawBondLine(0, 0);
          drawBondLine(nx * off, ny * off);
          drawBondLine(-nx * off, -ny * off);
        } else {
          drawBondLine(0, 0);
        }
      } else {
        const { a } = item;
        const rBase = a.r || 0.34;
        const radius = rBase * scaleBase * a.p.persp * (state.spaceFill ? 1.85 : 1.0);
        const col = a.color || '#38bdf8';

        // Soft glow for highlighted atoms
        if (a.glow) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(a.p.sx, a.p.sy, radius * 1.45, 0, Math.PI * 2);
          ctx.fillStyle = a.glow;
          ctx.globalAlpha = 0.22;
          ctx.fill();
          ctx.restore();
        }

        // Phong-like radial gradient
        const gx = a.p.sx - radius * 0.34;
        const gy = a.p.sy - radius * 0.34;
        const grad = ctx.createRadialGradient(gx, gy, radius * 0.1, a.p.sx, a.p.sy, radius);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.28, shadeColor(col, 1.18));
        grad.addColorStop(0.75, col);
        grad.addColorStop(1, shadeColor(col, 0.35));

        ctx.beginPath();
        ctx.arc(a.p.sx, a.p.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        if (a.label && !state.hideLabels && radius > 10) {
          ctx.fillStyle = a.labelColor || (col === '#e2e8f0' || col === '#f8fafc' ? '#0f172a' : '#f8fafc');
          ctx.font = `700 ${Math.max(10, Math.round(radius * 0.62))}px "Be Vietnam Pro", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(a.label, a.p.sx, a.p.sy + 0.5);
        }
      }
    });

    return projAtoms;
  }

  return { attachOrbitControls, renderScene, rotatePoint };
})();
