import { mod } from "../Utilities/Common";
import { Vector } from "../Vector/Vector";

export abstract class CanvasElement2D {
    protected color: string = "#222222";

    get g$color(): string {
        return this.color;
    }

    set s$color(color: string) {
        this.color = color;
    }

    abstract move(vec: Vector<2>): void;
    abstract rot(radian: number, center: Vector<2>): void;
    abstract draw(ct: CanvasRenderingContext2D): void;
}

export class Point extends CanvasElement2D {
    private coordinate: Vector<2>;
    private radius: number = 1;

    constructor(coordinate: Vector<2>) {
        super();
        this.coordinate = coordinate;
    }

    get g$coordinate() {
        return this.coordinate;
    }

    get g$radius(): number {
        return this.radius;
    }

    set s$radius(radius: number) {
        this.radius = radius;
    }

    move(vec: Vector<2>): void {
        this.coordinate = this.coordinate.add(vec);
    }

    rot(radian: number, center: Vector<2> = new Vector(0, 0)): void {
        this.coordinate = this.coordinate.rot2d(radian, center);
    }

    draw(ct: CanvasRenderingContext2D): void {
        ct.strokeStyle = this.color;
        ct.fillStyle = this.color;
        ct.beginPath();
        ct.arc(this.coordinate.get(0), this.coordinate.get(1), this.radius, 0, Math.PI * 2);
        ct.stroke();
        ct.fill();
    }
}

export class Circle extends Point {
    draw(ct: CanvasRenderingContext2D): void {
        ct.strokeStyle = this.color;
        ct.fillStyle = this.color;
        ct.beginPath();
        ct.arc(this.g$coordinate.get(0), this.g$coordinate.get(1), this.g$radius, 0, Math.PI * 2);
        ct.stroke();
    }

    isInside(point: Point): boolean {
        return this.g$coordinate.sub(point.g$coordinate).g$size <= this.g$radius;
    }
}

export type Side = "left" | "middle" | "right";

export class Line extends CanvasElement2D {
    private start: Vector<2>;
    private end: Vector<2>;
    private width: number = 1;

    constructor(start: Vector<2>, end: Vector<2>) {
        super();
        this.start = start;
        this.end = end;
    }

    get g$start(): Vector<2> {
        return this.start;
    }

    get g$end(): Vector<2> {
        return this.end;
    }

    get g$width(): number {
        return this.width;
    }

    get g$vec(): Vector<2> {
        return this.end.sub(this.start);
    }

    set s$width(width: number) {
        this.width = width;
    }

    move(vec: Vector<2>): void {
        this.start = this.start.add(vec);
        this.end = this.end.add(vec);
    }

    rot(radian: number, center: Vector<2> = new Vector(0, 0)): void {
        this.start = this.start.rot2d(radian, center);
        this.end = this.end.rot2d(radian, center);
    }

    draw(ct: CanvasRenderingContext2D): void {
        ct.strokeStyle = this.color;
        ct.lineWidth = this.width;
        ct.beginPath();
        ct.moveTo(...(this.start.g$array as [number, number]));
        ct.lineTo(...(this.end.g$array as [number, number]));
        ct.stroke();
    }

    getSide(vec: Vector<2>): Side {
        const arg = this.g$vec.g$angle2d;
        const rotatedY = vec.rot2d(-arg, this.start).get(1);
        if (rotatedY > this.start.get(1)) return "right";
        else if (rotatedY === this.start.get(1)) return "middle";
        else return "left";
    }

    isOn(vec: Vector<2>): boolean {
        const vec1 = this.g$vec;
        const vec2 = vec.sub(this.start);
        if (vec1.g$angle2d != vec2.g$angle2d) return false;
        if (vec2.g$size > vec1.g$size) return false;
        return true;
    }

    isCross(line: Line) {
        const fix1 = this.g$vec.setSize(1);
        const fix2 = line.g$vec.setSize(1);
        const s1 = line.getSide(this.start.sub(fix1));
        const e1 = line.getSide(this.end.add(fix1));
        const s2 = this.getSide(line.start.sub(fix2));
        const e2 = this.getSide(line.end.add(fix2));
        if (s1 != e1 && s2 != e2) return true;
        return false;
    }

    getIntersection(line: Line): Vector<2> | null {
        if (!this.isCross(line)) return null;
        const line1 = this.g$vec;
        const line2 = line.g$vec;
        const check = line1.cross2d(line2);
        if (!check) return null;
        return line1.mul(line.g$start.sub(this.start).cross2d(line2) / check).add(this.start);
    }

    getDistance(vec: Vector<2>): number {
        const segment = this.g$vec;
        const toPoint = vec.sub(this.start);
        const segLen2 = segment.dot(segment);
        if (segLen2 === 0) return vec.distance(this.start);

        const projection = toPoint.dot(segment) / segLen2;
        if (projection <= 0) return vec.distance(this.start);
        if (projection >= 1) return vec.distance(this.end);

        const closestPoint = this.start.add(segment.mul(projection));
        return vec.distance(closestPoint);
    }

    mul(scaler: number) {
        this.end = this.g$vec.mul(scaler).add(this.start);
        return this;
    }
}

export class Polygon extends CanvasElement2D {
    private readonly lines: Line[] = [];
    private fill: string = "";
    private width: number = 1;

    constructor(...vectors: Vector<2>[]) {
        super();
        vectors.forEach((vector, i) => {
            this.lines.push(new Line(vector, vectors[mod(i + 1, vectors.length)]));
        });
        this.color = "#dd0000";
    }

    get g$fill(): string {
        return this.fill;
    }

    get g$width(): number {
        return this.width;
    }

    get g$lines(): Line[] {
        return this.lines;
    }

    set s$width(width: number) {
        this.width = width;
    }

    set s$color(color: string) {
        this.color = color;
        this.lines.forEach((line) => (line.s$color = color));
    }

    set s$fill(fill: string) {
        this.fill = fill;
    }

    move(vec: Vector<2>): void {
        this.lines.forEach((line) => line.move(vec));
    }

    rot(radian: number, center: Vector<2> = new Vector(0, 0)): void {
        this.lines.forEach((line) => line.rot(radian, center));
    }

    draw(ct: CanvasRenderingContext2D): void {
        ct.strokeStyle = this.color;
        ct.lineWidth = this.width;
        ct.fillStyle = this.fill;
        ct.beginPath();
        this.lines.forEach((line, i) => {
            if (i == 0) ct.moveTo(...(line.g$start.g$array as [number, number]));
            else ct.lineTo(...(line.g$start.g$array as [number, number]));
        });
        ct.closePath();
        ct.stroke();
        if (this.fill) ct.fill();
    }

    /**
     * 内側にあるかどうか返す
     * 凸でないとうまくいかない
     */
    isInside(element: Vector<2> | CanvasElement2D): boolean {
        if (element instanceof Vector) return this.lines.every((line) => line.getSide(element) == "right");
        if (element instanceof Point) return this.isInside(element.g$coordinate);
        if (element instanceof Line) return this.isInside(element.g$start) && this.isInside(element.g$end) && this.lines.every((line) => !line.isCross(element));
        if (element instanceof Polygon) return element.lines.every((line) => this.isInside(line));
        if (element instanceof CanvasText) return true;
        return false;
    }
}

export class CanvasText extends CanvasElement2D {
    private coordinate: Vector<2>;
    private angle: number = 0;
    private text: string = "";
    private font: string = "";

    constructor(coordinate: Vector<2>) {
        super();
        this.coordinate = coordinate;
    }

    get g$text(): string {
        return this.text;
    }

    get g$font(): string {
        return this.font;
    }

    set s$angle(angle: number) {
        this.angle = angle;
    }

    set s$text(text: string) {
        this.text = text;
    }

    set s$font(font: string) {
        this.font = font;
    }

    move(vec: Vector<2>): void {
        this.coordinate = this.coordinate.add(vec);
    }

    rot(radian: number, center: Vector<2> = new Vector(0, 0)): void {
        this.coordinate = this.coordinate.rot2d(radian, center);
        this.angle += radian;
    }

    draw(ct: CanvasRenderingContext2D): void {
        ct.font = this.font;
        ct.fillStyle = this.g$color;

        ct.save();
        ct.translate(...(this.coordinate.g$array as [number, number]));
        ct.rotate(this.angle);
        ct.fillText(this.text, 0, 0);
        ct.restore();
    }
}
