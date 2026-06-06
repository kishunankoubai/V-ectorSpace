import { Vector } from "../Vector/Vector";
import { CanvasElement2D } from "./CanvasElement";

export class Canvas {
    private canvas: HTMLCanvasElement = document.createElement("canvas");
    private ct: CanvasRenderingContext2D;
    private magnification: number = 1;
    private center: Vector<2>;
    registeredElements: CanvasElement2D[] = [];

    constructor(elements?: CanvasElement2D[]) {
        this.ct = this.canvas.getContext("2d")!;
        this.registeredElements = elements || [];
        this.center = this.g$center;
    }

    get g$element(): HTMLCanvasElement {
        return this.canvas;
    }

    get g$center(): Vector<2> {
        return new Vector(this.canvas.width / 2, this.canvas.height / 2);
    }

    get g$magnification(): number {
        return this.magnification;
    }

    set s$size([width, height]: [number, number]) {
        this.canvas.width = width;
        this.canvas.height = height;
    }

    setZoom(magnification: number = 1, center: Vector<2> = this.g$center.mul(this.magnification - 1)) {
        this.magnification = magnification;
        this.center = center;
    }

    draw() {
        this.ct.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ct.save();
        this.ct.translate(...(this.center.mul(-1).g$array as [number, number]));
        this.ct.scale(this.magnification, this.magnification);
        this.registeredElements.forEach((element) => {
            element.draw(this.ct);
        });
        // this.ct.translate(...(this.center.g$array as [number, number]));
        this.ct.restore();
    }

    drawElement(element: CanvasElement2D) {
        element.draw(this.ct);
    }
}
