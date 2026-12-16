// 카메라: 주인공을 부드럽게 따라간다
export class Camera {
  constructor() { this.x = 0; this.y = 0; this.follow = true; }
  snap(x, y) { this.x = x; this.y = y; }
  update(dt, tx, ty) {
    if (!this.follow) return;
    const k = 1 - Math.exp(-12 * dt);
    this.x += (tx - this.x) * k; this.y += (ty - this.y) * k;
  }
}
