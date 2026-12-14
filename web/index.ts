/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STUDIO (MIX ▸ STUDIO): the live room seen through the glass of the control room, with its wood floor and the
 * panels on its walls. The monitors are on the console below the glass.
 *
 *   where a position stands   Across is left … right on the front speakers. The distance from the glass (from the
 *                             mics) is how much of the ROOM is heard with it: near the glass it is dry; at the back
 *                             wall it is in the room, with the room all around (4.0 / 5.1: the surrounds carry it).
 *   how tall it stands        How loud (flat = OFF … +10 dB).
 *
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/studio) to wbs-studio-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "and studio").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (StudioView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import type { Format } from '../../../../src/modules/venue/client';

/** The half width, depth and height of the room, metres. */
const W = 5, D = 6, H = 3.2;
/** The home rows: pan y and the x of each position. */
const ROWS: [number, number[]][] = [[0.2, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]], [0.5, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]], [0.82, [-0.6, -0.2, 0.2, 0.6]]];
/** The monitors on the console below the glass (the surrounds are behind the listener). */
const FRONTS: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -0.55, 0], ['R', 0.55, 1]],
  '4.0': [['L', -0.55, 0], ['R', 0.55, 1]],
  '5.1': [['L', -0.55, 0], ['R', 0.55, 1], ['C', 0, 2]],
};

/** The STUDIO place. Why: the venue kit draws and pans from it. */
export const STUDIO: Place = {
  key: 'studio', name: 'STUDIO', camY: 2.6, z0: 4.2, hmax: 2.0, r: 0.3, format0: '2.0',
  fit: [[-W, 0, 0], [W, 0, 0], [-W, H, D], [W, H, D], [0, -0.9, -1.2]],
  home: (k) => { for (const [y, xs] of ROWS) { if (k < xs.length) return [xs[k], y]; k -= xs.length; } return [0, 0.5]; },
  clamp: (x, y) => [Math.max(-1, Math.min(1, x)), Math.max(0, Math.min(1, y))],
  toWorld: (x, y) => [x * W * 0.92, 0.3 + y * (D - 0.6)],
  fromWorld: (X, Z) => [X / (W * 0.92), (Z - 0.3) / (D - 0.6)],
  speakers: (f) => FRONTS[f].map(([n, x, ch]) => [n, x * W, -0.45, -1.1, ch]),
  drawFloor: ({ g, poly, P, c, dpr, eye }: Draw) => {
    // The walls around the camera: the back wall and its panels, the side walls and their panels.
    if (eye[2] < D) {
      poly([[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], c.drop);
      for (let i = 0; i < 6; i++) {
        const x0 = -W + 0.5 + i * ((2 * W - 1) / 6), x1 = x0 + (2 * W - 1) / 6 - 0.25;
        poly([[x0, 0.9, D], [x1, 0.9, D], [x1, 2.5, D], [x0, 2.5, D]], c.seat, c.board);
      }
    }
    const sides = [-1, 1].filter((s) => s * eye[0] < W);
    for (const s of sides) poly([[s * W, 0, 0], [s * W, 0, D], [s * W, H, D], [s * W, H, 0]], c.edge);
    for (const s of sides) for (let z = 1; z < D; z += 1.6) poly([[s * W, 0.9, z], [s * W, 0.9, z + 1.1], [s * W, 2.4, z + 1.1], [s * W, 2.4, z]], c.seat, c.board);
    // The wood floor, its boards going away from the glass, the rug below the band.
    poly([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], c.floor);
    g.strokeStyle = c.board; g.lineWidth = dpr; g.beginPath();
    for (let x = -W; x <= W + 1e-6; x += 0.5) { const a = P([x, 0, 0]), b = P([x, 0, D]); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    g.stroke();
    poly([[-W * 0.6, 0.01, 2.2], [W * 0.6, 0.01, 2.2], [W * 0.6, 0.01, 5.2], [-W * 0.6, 0.01, 5.2]], 'rgba(120,40,30,0.35)');
  },
  drawOver: ({ g, c, dpr }: Draw, w: number, h: number) => {
    // The glass of the control room: its frame, and a sheen across it.
    const f = Math.max(6 * dpr, Math.min(w, h) * 0.035);
    g.save();
    g.fillStyle = '#0b0c0e';
    g.beginPath(); g.rect(0, 0, w, h); g.roundRect(f, f, w - 2 * f, h - 2 * f, 2 * f); g.fill('evenodd');
    const sheen = g.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0.15, 'rgba(255,255,255,0)'); sheen.addColorStop(0.22, c.glass); sheen.addColorStop(0.3, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.62, 'rgba(255,255,255,0)'); sheen.addColorStop(0.66, c.glass); sheen.addColorStop(0.7, 'rgba(255,255,255,0)');
    g.fillStyle = sheen; g.fillRect(f, f, w - 2 * f, h - 2 * f);
    g.restore();
  },
};

/** The STUDIO view: the venue kit with this place. Why: src/app.ts builds it. */
export class StudioView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, STUDIO, 'M456 STUDIO: the live room through the glass. Across is left … right, how far from the glass how much of the room, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
