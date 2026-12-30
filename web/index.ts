/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STUDIO (MIX ▸ STUDIO): the live room seen through the glass of the control room, with its wood floor and the
 * panels on its walls. The monitors are on the console below the glass.
 *
 *   where a position stands   Across is left … right on the front speakers. The distance from the glass (from the
 *                             microphones) is how much of the ROOM is heard with it: near the glass it is dry; at the back
 *                             wall it is in the room, with the room all around (4.0 / 5.1: the surrounds carry it).
 *   how tall it stands        How loud (flat = OFF … +10 decibels).
 *
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/studio) to wbs-studio-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "and studio").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (StudioView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import type { Format } from '../../../../src/modules/venue/client';

/** The half width, depth and height of the room, metres. */
const HALF_WIDTH = 5, DEPTH = 6, HEIGHT = 3.2;
/** The home rows: pan depth and the pan across of each position. */
const ROWS: [number, number[]][] = [[0.2, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]], [0.5, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]], [0.82, [-0.6, -0.2, 0.2, 0.6]]];
/** The monitors on the console below the glass (the surrounds are behind the listener). */
const FRONTS: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -0.55, 0], ['R', 0.55, 1]],
  '4.0': [['L', -0.55, 0], ['R', 0.55, 1]],
  '5.1': [['L', -0.55, 0], ['R', 0.55, 1], ['C', 0, 2]],
};

/** The STUDIO place. Why: the venue kit draws and pans from it. */
export const STUDIO: Place = {
  key: 'studio', name: 'STUDIO', cameraHeight: 2.6, cameraDepth: 4.2, hmax: 2.0, radius: 0.3, format0: '2.0',
  fit: [[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [-HALF_WIDTH, HEIGHT, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [0, -0.9, -1.2]],
  home: (positionIndex) => { for (const [panDepth, acrossList] of ROWS) { if (positionIndex < acrossList.length) return [acrossList[positionIndex], panDepth]; positionIndex -= acrossList.length; } return [0, 0.5]; },
  clamp: (panAcross, panDepth) => [Math.max(-1, Math.min(1, panAcross)), Math.max(0, Math.min(1, panDepth))],
  toWorld: (panAcross, panDepth) => [panAcross * HALF_WIDTH * 0.92, 0.3 + panDepth * (DEPTH - 0.6)],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / (HALF_WIDTH * 0.92), (worldDepth - 0.3) / (DEPTH - 0.6)],
  speakers: (format) => FRONTS[format].map(([speakerName, speakerAcross, channel]) => [speakerName, speakerAcross * HALF_WIDTH, -0.45, -1.1, channel]),
  drawFloor: ({ context: context, polygon: polygon, project: project, colours: colours, pixelRatio: devicePixelRatio, eye }: Draw) => {
    // The walls around the camera: the back wall and its panels, the side walls and their panels.
    if (eye[2] < DEPTH) {
      polygon([[-HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [-HALF_WIDTH, HEIGHT, DEPTH]], colours.drop);
      for (let panelIndex = 0; panelIndex < 6; panelIndex++) {
        const panelLeft = -HALF_WIDTH + 0.5 + panelIndex * ((2 * HALF_WIDTH - 1) / 6), panelRight = panelLeft + (2 * HALF_WIDTH - 1) / 6 - 0.25;
        polygon([[panelLeft, 0.9, DEPTH], [panelRight, 0.9, DEPTH], [panelRight, 2.5, DEPTH], [panelLeft, 2.5, DEPTH]], colours.seat, colours.board);
      }
    }
    const sides = [-1, 1].filter((sideSign) => sideSign * eye[0] < HALF_WIDTH);
    for (const sideSign of sides) polygon([[sideSign * HALF_WIDTH, 0, 0], [sideSign * HALF_WIDTH, 0, DEPTH], [sideSign * HALF_WIDTH, HEIGHT, DEPTH], [sideSign * HALF_WIDTH, HEIGHT, 0]], colours.edge);
    for (const sideSign of sides) for (let panelDepth = 1; panelDepth < DEPTH; panelDepth += 1.6) polygon([[sideSign * HALF_WIDTH, 0.9, panelDepth], [sideSign * HALF_WIDTH, 0.9, panelDepth + 1.1], [sideSign * HALF_WIDTH, 2.4, panelDepth + 1.1], [sideSign * HALF_WIDTH, 2.4, panelDepth]], colours.seat, colours.board);
    // The wood floor, its boards going away from the glass, the rug below the band.
    polygon([[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, DEPTH], [-HALF_WIDTH, 0, DEPTH]], colours.floor);
    context.strokeStyle = colours.board; context.lineWidth = devicePixelRatio; context.beginPath();
    for (let boardAcross = -HALF_WIDTH; boardAcross <= HALF_WIDTH + 1e-6; boardAcross += 0.5) { const boardNear = project([boardAcross, 0, 0]), boardFar = project([boardAcross, 0, DEPTH]); context.moveTo(boardNear[0], boardNear[1]); context.lineTo(boardFar[0], boardFar[1]); }
    context.stroke();
    polygon([[-HALF_WIDTH * 0.6, 0.01, 2.2], [HALF_WIDTH * 0.6, 0.01, 2.2], [HALF_WIDTH * 0.6, 0.01, 5.2], [-HALF_WIDTH * 0.6, 0.01, 5.2]], 'rgba(120,40,30,0.35)');
  },
  drawOver: ({ context: context, colours: colours, pixelRatio: devicePixelRatio }: Draw, width: number, height: number) => {
    // The glass of the control room: its frame, and a sheen across it.
    const frame = Math.max(6 * devicePixelRatio, Math.min(width, height) * 0.035);
    context.save();
    context.fillStyle = '#0b0c0e';
    context.beginPath(); context.rect(0, 0, width, height); context.roundRect(frame, frame, width - 2 * frame, height - 2 * frame, 2 * frame); context.fill('evenodd');
    const sheen = context.createLinearGradient(0, 0, width, height);
    sheen.addColorStop(0.15, 'rgba(255,255,255,0)'); sheen.addColorStop(0.22, colours.glass); sheen.addColorStop(0.3, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.62, 'rgba(255,255,255,0)'); sheen.addColorStop(0.66, colours.glass); sheen.addColorStop(0.7, 'rgba(255,255,255,0)');
    context.fillStyle = sheen; context.fillRect(frame, frame, width - 2 * frame, height - 2 * frame);
    context.restore();
  },
};

/** The STUDIO view: the venue kit with this place. Why: src/app.ts builds it. */
export class StudioView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, STUDIO, 'M456 STUDIO: the live room through the glass. Across is left … right, how far from the glass how much of the room, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
