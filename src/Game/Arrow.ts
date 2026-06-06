import { Circle, Line, Point } from "../Canvas/CanvasElement";
import { Vector } from "../Vector/Vector";

export class Arrow extends Line {
    draw(ct: CanvasRenderingContext2D): void {
        ct.strokeStyle = this.color;
        ct.lineWidth = this.g$width;
        ct.beginPath();
        ct.moveTo(...(this.g$start.g$array as [number, number]));
        ct.lineTo(...(this.g$end.g$array as [number, number]));
        ct.stroke();
        const arrowHead = this.g$start.sub(this.g$end).setSize(20);
        ct.beginPath();
        ct.moveTo(...(this.g$end.g$array as [number, number]));
        ct.lineTo(...(arrowHead.rot2d(Math.PI / 6).add(this.g$end).g$array as [number, number]));
        ct.stroke();
        ct.beginPath();
        ct.moveTo(...(this.g$end.g$array as [number, number]));
        ct.lineTo(...(arrowHead.rot2d(-Math.PI / 6).add(this.g$end).g$array as [number, number]));
        ct.stroke();
    }
}

export class Player extends Point {
    velocity: Vector<2> = new Vector(0, 0);
    relativeX = 0;
    constructor(coordinate: Vector<2>) {
        super(coordinate);
        this.s$radius = 50;
    }

    get g$vLine(): Arrow {
        return new Arrow(this.g$coordinate, this.velocity.add(this.g$coordinate));
    }

    draw(ct: CanvasRenderingContext2D): void {
        ct.lineWidth = 1;
        ct.strokeStyle = this.color;
        ct.fillStyle = this.color;
        ct.beginPath();
        ct.arc(this.g$coordinate.get(0), this.g$coordinate.get(1), this.g$radius / 3, 0, Math.PI * 2);
        ct.stroke();
        const vertex = 8;
        const radius = this.g$radius;
        const rotate = this.relativeX / ((radius / 2) * Math.PI);
        for (let i = 0; i < vertex; i++) {
            ct.beginPath();
            ct.moveTo(...(this.g$coordinate.add(new Vector(radius, 0).rot2d(((Math.PI * 2) / vertex) * i + rotate)).g$array as [number, number]));
            ct.lineTo(...(this.g$coordinate.add(new Vector(radius, 0).rot2d(((Math.PI * 2) / vertex) * (i + 2) + rotate)).g$array as [number, number]));
            ct.stroke();
        }
    }
}

export class EventCircle extends Circle {
    rotation: number | null = null;
    spawn: boolean = false;
    gravity: Vector<2> | null = null;
    goal: boolean = false;
    zoom: number | null = null;
}
