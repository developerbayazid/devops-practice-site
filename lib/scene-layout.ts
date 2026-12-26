// Where everything sits in the 3D architecture scene. Plain data and maths
// (no Three.js here), so it can be tested with `node --test`.

export type NodeId =
  | "user"
  | "dns"
  | "lb"
  | "ec2a"
  | "ec2b"
  | "nginx"
  | "app"
  | "s3"
  | "vpc";

export type Vec3 = [number, number, number];

export const NODES: Record<NodeId, { position: Vec3; label: string; info: string }> = {
  user: { position: [-6.6, 0, 0], label: "You", info: "Your browser asks for the page." },
  dns: { position: [-3.8, 0, 0], label: "DNS", info: "Turns the domain name into an address." },
  lb: { position: [-0.8, 0, 0], label: "Load balancer", info: "Sends each request to a healthy server." },
  ec2a: { position: [4, 1.8, 0], label: "EC2 · A", info: "A server in the private subnet." },
  ec2b: { position: [4, -1.8, 0], label: "EC2 · B", info: "A second server, so one can fail." },
  nginx: { position: [3.3, 1.8, 0.75], label: "nginx", info: "Receives the request and passes it to the app." },
  app: { position: [4.7, 1.8, 0.75], label: "docker", info: "The Next.js app, on port 3000." },
  s3: { position: [-3.8, -3, 0], label: "S3", info: "Stores static files." },
  vpc: { position: [1.8, 0, -0.9], label: "VPC", info: "Your private network in AWS." },
};

type Route = { id: "a" | "b" | "s3"; points: Vec3[] };

export type Layout = {
  positions: Record<NodeId, Vec3>;
  routes: Route[];
  // Middle of the drawing, and half the width and height it needs.
  center: [number, number];
  halfW: number;
  halfH: number;
  // VPC, public subnet, private subnet: width, height, x, y.
  zones: [number, number, number, number][];
};

export const HALF_WIDTH = 7.5;
export const HALF_HEIGHT = 4.2;
const WIDE_CENTER = -0.4;

const wide = Object.fromEntries(
  Object.entries(NODES).map(([id, node]) => [id, node.position]),
) as Record<NodeId, Vec3>;

// Phones: the request runs from top to bottom, the two servers side by side.
const tall: Record<NodeId, Vec3> = {
  user: [0, 6.6, 0],
  dns: [0, 4.1, 0],
  s3: [-2.6, 4.1, 0],
  lb: [0, 1, 0],
  ec2a: [-1.75, -3.2, 0],
  ec2b: [1.75, -3.2, 0],
  nginx: [-2.45, -3.2, 0.75],
  app: [-1.05, -3.2, 0.75],
  vpc: [2.4, -0.7, -0.9],
};

export function layoutFor(portrait: boolean): Layout {
  const p = portrait ? tall : wide;
  // Requests turn here to reach a server.
  const turn = portrait ? -1.4 : 1.6;
  const via = (server: Vec3): Vec3[] =>
    portrait
      ? [[0, turn, 0], [server[0], turn, 0]]
      : [[turn, 0, 0], [turn, server[1], 0]];
  const toServer = (server: Vec3): Vec3[] => [p.user, p.dns, p.lb, ...via(server), server];
  return {
    positions: p,
    routes: [
      { id: "a", points: toServer(p.ec2a) },
      { id: "b", points: toServer(p.ec2b) },
      { id: "s3", points: [p.user, p.dns, p.s3] },
    ],
    center: portrait ? [0, 1.1] : [WIDE_CENTER, 0],
    halfW: portrait ? 3.8 : HALF_WIDTH,
    halfH: portrait ? 6.6 : HALF_HEIGHT,
    zones: portrait
      ? [[7.2, 7.6, 0, -1.4], [5, 2.9, 0, 0.8], [6.6, 2.9, 0, -3.1]]
      : [[8.6, 6.8, 2, 0], [2.6, 5.8, -0.8, 0], [3.8, 5.8, 4, 0]],
  };
}

// Where the camera looks when some parts are highlighted. zoom is a fraction
// of the whole-diagram distance: 1 shows everything, smaller is closer.
export function focusFor(lit: NodeId[]): { x: number; y: number; zoom: number } {
  const points = lit.filter((id) => id !== "vpc").map((id) => NODES[id].position);
  if (points.length === 0) return { x: WIDE_CENTER, y: 0, zoom: 1 };
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const spread = Math.max((maxX - minX) / 2 / HALF_WIDTH, (maxY - minY) / 2 / HALF_HEIGHT);
  const zoom = Math.min(1, Math.max(0.72, spread + 0.5));
  // Never pan past the drawing's edge: that would show empty space.
  const clamp = (v: number, mid: number, slack: number) =>
    Math.min(mid + slack, Math.max(mid - slack, v));
  return {
    x: clamp((minX + maxX) / 2, WIDE_CENTER, (1 - zoom) * HALF_WIDTH),
    y: clamp((minY + maxY) / 2, 0, (1 - zoom) * HALF_HEIGHT),
    zoom,
  };
}

// Camera distance at which a box of this half size fits a view of this shape.
export function fitDistance(halfW: number, halfH: number, fovDeg: number, aspect: number): number {
  const tan = Math.tan((fovDeg * Math.PI) / 360);
  return Math.max(halfH / tan, halfW / (tan * aspect));
}
