import { CanvasElement2D, CanvasText, Polygon } from "../Canvas/CanvasElement";
import { MyEventListener } from "../Utilities/MyEventListener";
import { Vector } from "../Vector/Vector";
import { Arrow, EventCircle } from "./Arrow";

export type StageClass = new () => Stage;

export abstract class Stage extends MyEventListener {
    protected canvasElements: CanvasElement2D[] = [];
    protected firstPlayerPosition: Vector<2> = new Vector(0, 0);
    protected alivePolygon: Polygon = new Polygon(new Vector(-1000, -1000), new Vector(1000, -1000), new Vector(1000, 1000), new Vector(-1000, 1000));

    constructor() {
        super();
        this.createStage();
    }

    get g$canvasElements() {
        return this.canvasElements;
    }
    get g$firstPlayerPosition() {
        return this.firstPlayerPosition.g$copy;
    }

    get g$alivePolygon() {
        return this.alivePolygon;
    }

    protected arrow(x1: number, y1: number, x2: number, y2: number) {
        return new Arrow(new Vector(x1, y1), new Vector(x2, y2));
    }

    protected text(x: number, y: number, text: string, radian: number = 0, font: string = "30px Klee One") {
        const canvasText = new CanvasText(new Vector(x, y));
        canvasText.s$text = text;
        canvasText.s$font = font;
        canvasText.s$angle = radian;
        return canvasText;
    }

    protected polygon(...coordinates: [number, number][]) {
        return new Polygon(...coordinates.map((coordinate) => new Vector(...coordinate)));
    }

    protected eventCircle(
        x: number,
        y: number,
        radius: number,
        { rotation, spawn, gravity, goal, zoom }: { rotation?: number; spawn?: boolean; gravity?: [number, number]; goal?: boolean; zoom?: number } = {}
    ) {
        const circle = new EventCircle(new Vector(x, y));
        circle.s$radius = radius;
        circle.rotation = rotation != null ? rotation : null;
        circle.spawn = spawn || false;
        circle.gravity = gravity ? new Vector(...gravity) : null;
        circle.goal = goal || false;
        circle.zoom = zoom != null ? zoom : null;
        return circle;
    }

    abstract createStage(): void;
}

export class Stage0 extends Stage {
    createStage(): void {
        this.firstPlayerPosition = new Vector(200, 200);
        this.alivePolygon = this.polygon([-2000, -2400], [5400, -2400], [5400, 1500], [-2000, 1500]);
        this.canvasElements.push(
            this.arrow(0, 0, 100, 400),
            this.arrow(100, 400, 1000, 400),
            this.text(300, 450, "左右移動"),
            this.text(300, 500, "PC:AD or ←→"),
            this.text(300, 550, "Gamepad:スティック"),
            this.text(900, 350, "➡"),
            this.arrow(1000, 400, 1500, 300),
            this.arrow(1500, 500, 2500, 500),
            this.arrow(1900, 500, 1900, 400),
            this.text(1900, 600, "ジャンプ"),
            this.text(1900, 650, "PC:スペース or ↑"),
            this.text(1900, 700, "Gamepad:Aボタン or 〇ボタン"),
            this.arrow(2200, 500, 2200, 300),
            this.arrow(2500, 500, 2700, 600),
            this.text(2600, 530, "➡"),
            this.arrow(2700, 600, 4000, 600),
            this.arrow(2900, 400, 2900, 600),
            this.arrow(3000, 350, 3000, 700),
            this.arrow(3100, 650, 3100, 400),
            this.arrow(3200, 450, 3200, 600),
            this.arrow(3300, 800, 3300, 450),
            this.text(2800, 300, "矢印は右側からは通れる"),
            this.eventCircle(3600, 600, 80, { spawn: true }),
            this.text(3480, 750, "チェックポイント"),
            this.text(3950, 550, "⬆"),
            this.arrow(3800, 400, 4200, 400),
            this.arrow(3800, 200, 4200, 200),
            this.arrow(3700, 0, 3950, 0),
            this.arrow(4300, 0, 4050, 0),
            this.arrow(3950, -200, 3700, -200),
            this.arrow(4050, -200, 4300, -200),
            this.arrow(3600, -450, 3900, -400),
            this.text(3900, -450, "⬅"),
            this.arrow(3000, -450, 3600, -450),
            this.arrow(2400, -1050, 3000, -450),
            this.text(2800, -550, "⬆"),
            this.text(3200, -700, "ダッシュ"),
            this.text(3200, -650, "PC:Shift"),
            this.text(3200, -600, "Gamepad:×ボタン or Bボタン"),
            this.arrow(2000, -1050, 2400, -1050),
            this.arrow(2000, -1350, 2000, -1050),
            this.eventCircle(2200, -1250, 80, { spawn: true, rotation: Math.PI }),
            this.text(2050, -950, "丸いものには意味がある"),
            this.text(2350, -1550, "丸いものには意味がある", Math.PI),
            this.text(1600, -1400, "➡", Math.PI),
            this.arrow(2400, -1450, 1600, -1450),
            this.arrow(2400, -1150, 2400, -1450),
            this.eventCircle(1200, -1250, 100, { rotation: 2 * Math.PI }),
            this.arrow(1050, -1450, 1050, -600),
            this.arrow(1350, -300, 1350, -1150),
            this.eventCircle(1200, -450, 120, { rotation: -Math.PI / 2 }),
            this.arrow(1050, -600, 500, -500),
            this.arrow(500, -400, 1350, -300),
            this.arrow(-1900, -2300, -1900, -2100),
            this.text(-1800, -2300, "ここにはなにもないよ", Math.PI / 2),
            this.eventCircle(500, -450, 80, { goal: true })
            //
        );
    }
}

export class Stage1 extends Stage {
    createStage(): void {
        this.firstPlayerPosition = new Vector(400, -100);
        this.alivePolygon = this.polygon([-1000, -2600], [3500, -2600], [3500, 1200], [-1000, 1200]);
        this.canvasElements.push(
            this.eventCircle(400, -100, 80, { spawn: true, zoom: 1.5, gravity: [0, 0.8] }),
            this.arrow(-300, 400, -300, 0),
            this.arrow(-300, 400, 1000, 400),
            this.arrow(-300, 400, -800, 400),
            this.text(700, 375, "➡"),
            this.arrow(1000, 250, 1100, 250),
            this.arrow(1100, -50, 1300, -50),
            this.arrow(1300, -400, 1600, -400),
            this.arrow(-800, 800, 0, 800),
            this.eventCircle(-100, 800, 80, { zoom: 1, gravity: [0, 0.18] }),
            this.text(-175, 1000, "より高みへ"),
            this.arrow(1400, -800, 1500, -800),
            this.text(1450, -100, "⬆"),
            this.eventCircle(1450, -880, 80, { spawn: true, gravity: [0, 0.9], rotation: 0 }),
            this.text(1600, -900, "⬆"),
            this.arrow(1200, -1600, 1400, -800),
            this.arrow(1500, -800, 1700, -1600),
            this.arrow(1300, -1000, 1450, -1000),
            this.arrow(1600, -1000, 1450, -1000),
            this.arrow(1250 + 400 / 3, -1200, 1250, -1200),
            this.arrow(1250 + 400 / 3, -1200, 1250 + (400 * 2) / 3, -1200),
            this.arrow(1650, -1200, 1250 + (400 * 2) / 3, -1200),
            this.arrow(1325, -1400, 1200, -1400),
            this.arrow(1450, -1400, 1325, -1400),
            this.arrow(1450, -1400, 1575, -1400),
            this.arrow(1700, -1400, 1575, -1400),
            this.arrow(1150, -1600, 1750, -1600),
            this.arrow(1150, -2100, 1150, -1600),
            this.arrow(1750, -1600, 1750, -2000),
            this.eventCircle(1450, -1850, 80, { gravity: [0, -0.7], rotation: 0 }),
            this.arrow(1800, -2100, 1100, -2100),
            this.text(1900, -2150, "➡"),
            this.arrow(2100, -2200, 1800, -2200),
            this.arrow(2400, -2300, 2100, -2300),
            this.eventCircle(2500, -2400, 80, { spawn: true, gravity: [0, 0.7], rotation: Math.PI / 3 }),
            this.text(2600, -2000, "⬇"),
            this.arrow(2650, -1900, 2650, -2450),
            this.arrow(2200, -1500, 2550, -1750),
            this.arrow(2100, -1000, 2100, -1300),
            this.arrow(2800, -1000, 2100, -1000),
            this.arrow(2100, -1300, 3400, -1020),
            this.arrow(2000, 1198, 2000, -1100),
            this.text(1900, 800, "顔にみえるね", -Math.PI / 2),
            this.polygon([1900, 1050], [1950, 1025], [1950, 1075]),
            this.polygon([1900, 950], [1950, 925], [1950, 975]),
            this.arrow(1975, 1050, 1975, 950),
            this.text(2050, -1000, "⬇"),
            this.eventCircle(2130, -920, 80, { gravity: [0, 0.7], rotation: Math.PI }),
            this.arrow(2800, -800, 2700, -850),
            this.arrow(2600, -650, 2500, -600),
            this.arrow(2400, -500, 2300, -550),
            this.arrow(2200, -350, 2100, -300),
            this.arrow(3300, -100, 2000, -100),
            this.text(2250, -50, "➡"),
            this.eventCircle(3250, 200, 80, { spawn: true, gravity: [0, 0.3], rotation: 0, zoom: 2 }),
            this.text(3240, -50, "⬇"),
            this.text(3000, 200, "ふわふわ"),
            this.eventCircle(3250, 1000, 70, { goal: true }),

            this.arrow(-900, -600, -700, -600),
            this.text(-950, -800, "ここにはなにもないよ")
            //
        );
    }
}
export class Stage2 extends Stage {
    createStage(): void {
        this.firstPlayerPosition = new Vector(0, -100);
        this.alivePolygon = this.polygon([-2000, -2600], [3500, -2600], [3500, 1200], [-2000, 1200]);
        this.canvasElements.push(
            this.eventCircle(0, -100, 80, { spawn: true, gravity: [0, 1.8], zoom: 1.4 }),
            this.arrow(-100, 300, 100, 300),
            this.arrow(200, 300, 300, 300),
            this.text(240, 275, "➡"),
            this.arrow(400, 300, 500, 300),
            this.arrow(600, 300, 700, 300),
            this.arrow(800, 300, 1200, 300),
            this.arrow(1050, 600, 1500, 250),
            this.text(1200, 400, "⬇"),
            this.arrow(800, 650, 1300, 900),
            this.arrow(1300, 900, 1600, 900),
            this.arrow(1600, 800, 1700, 800),
            this.arrow(1700, 700, 1800, 700),
            this.arrow(1850, 600, 2300, 600),
            this.eventCircle(2250, 600, 80, { spawn: true, gravity: [0, 0.7], zoom: 1 }),
            this.arrow(2300, 600, 2300, 200),
            this.text(2450, 600, "来た道、それは戻るべき道"),
            this.arrow(-800, 100, -200, 100),
            this.arrow(-200, 100, -200, -200),
            this.eventCircle(-650, 100, 80, { spawn: true, gravity: [-0.3, 0.7], rotation: -Math.PI / 2 }),
            this.text(-550, 200, "⬅"),
            this.arrow(-800, -500, -800, 100),
            this.text(-850, -400, "左への引力", Math.PI / 2),
            this.arrow(-700, -500, -800, -500),
            this.arrow(-700, -850, -700, -700),
            this.text(-750, -760, "⬆"),
            this.arrow(-500, -1050, -500, -900),
            this.arrow(-350, -1200, -300, -1050),
            this.arrow(-150, -1600, -100, -1200),
            this.arrow(-150, -1600, -100, -1200),
            this.arrow(-50, -2200, -150, -1600),
            this.eventCircle(-50, -2200, 80, { spawn: true, gravity: [0.3, 0.7], rotation: -Math.PI }),
            this.arrow(500, -2200, -50, -2200),
            this.text(350, -2250, "右への引力", Math.PI),
            this.text(550, -2050, "➡"),
            this.arrow(600, -2000, 500, -2050),
            this.arrow(600, -1800, 500, -1850),
            this.arrow(600, -1600, 500, -1650),
            this.arrow(600, -1600, 500, -1650),
            this.arrow(800, -1600, 700, -1600),
            this.arrow(1250, -1800, 1000, -2000),
            this.arrow(1550, -1800, 1300, -2000),
            this.eventCircle(1550, -1600, 80, { spawn: true, gravity: [0, 0.7], rotation: 0 }),
            this.arrow(1200, -800, 1400, -800),
            this.text(1200, -750, "ここにはなにもないよ"),
            this.arrow(1400, -1300, 2000, -1300),
            this.text(1850, -1325, "➡"),
            this.arrow(1300, -1650, 1400, -1300),
            this.arrow(2000, -1300, 3200, -500),
            this.eventCircle(3200, -400, 80, { gravity: [0, 0.4], rotation: -Math.PI / 2 }),
            this.text(3100, -250, "跳んではならぬ", Math.PI / 2),
            this.text(3225, -150, "⬇"),
            this.arrow(3200, -500, 3200, 100),
            this.arrow(3200, 100, 3100, 100),
            this.arrow(3100, 100, 3100, 200),
            this.arrow(3100, 200, 3200, 200),
            this.arrow(3098, 200, 3000, 200),
            this.eventCircle(3000, 300, 120, { gravity: [0, -1] }),
            this.text(3275, 200, "触れてはならぬ", Math.PI / 2),
            this.arrow(3200, 400, 3000, 400),
            this.arrow(3200, 400, 3200, 800),
            this.arrow(3200, 800, 3300, 900),
            this.arrow(3300, 900, 3300, 1100),
            this.eventCircle(3300, 1100, 50, { gravity: [-1, 0] }),
            this.eventCircle(3300, -2400, 80, { goal: true })
            //
        );
    }
}

export class Stage3 extends Stage {
    createStage(): void {
        this.firstPlayerPosition = new Vector(0, 300);
        this.alivePolygon = this.polygon([-2000, -1500], [2500, -1500], [2500, 1200], [-2000, 1200]);
        this.canvasElements.push(
            this.eventCircle(0, 300, 80, { spawn: true, gravity: [0, -0.7], zoom: 1.5, rotation: 0 }),
            this.arrow(-80, 0, -80, 300),
            this.arrow(80, 300, 80, 0),
            this.polygon([150, -300], [500, -100], [150, -275], [-150, -275], [-185, -175], [-500, -175], [-500, 100], [-550, -300]),
            this.text(100, -250, "➡"),
            this.polygon([-50, -500], [1450, 250], [600, 200], [600, -100]),
            this.polygon([-150, -750], [700, -350], [900, -350], [900, -300], [700, -300], [-150, -700], [-250, -450], [-250, -350], [-300, -500]),
            this.arrow(1500, -300, 1100, -300),
            this.arrow(1150, -150, 1150, -300),
            this.arrow(1100, -300, 400, -900),
            this.arrow(400, -900, -150, -900),
            this.arrow(-150, -900, -150, -750),
            this.eventCircle(-150, -900, 80, { spawn: true, gravity: [0, -0.1], zoom: 1.3, rotation: 0 }),
            this.text(150, -1100, "⬇"),
            this.text(-250, -1000, "始まりの場所より左へ"),
            this.arrow(2400, -1350, 2200, -1350),
            this.text(2150, -1400, "ここにはなにもないよ"),
            this.eventCircle(-400, -100, 80, { spawn: true, gravity: [0, 1.2], zoom: 1.1, rotation: Math.PI }),
            this.text(-350, 0, "さかさ", Math.PI),
            this.text(1200, -350, "➡"),
            this.arrow(1700, -200, 1600, -200),
            this.arrow(2100, -100, 1800, -100),
            this.arrow(2100, 150, 2100, -100),
            this.eventCircle(2000, -20, 80, { spawn: true, gravity: [0, 4], zoom: 1.1, rotation: (Math.PI * 3) / 2 }),
            this.text(-800, -300, "⬇"),
            this.arrow(-750, -400, -750, 200),
            this.arrow(-750, 275, -750, 400),
            this.arrow(-750, 475, -750, 600),
            this.arrow(-750, 600, -1900, 1100),
            this.eventCircle(-1900, 1100, 80, { goal: true })

            //
        );
    }
}

export class Stage4 extends Stage {
    createStage(): void {
        this.firstPlayerPosition = new Vector(0, 0);
        this.alivePolygon = this.polygon([-1600, -1500], [2800, -1500], [2800, 1300], [-1600, 1300]);
        this.canvasElements.push(
            this.eventCircle(0, 0, 80, { spawn: true, gravity: [0, 0.7], zoom: 1.7, rotation: 0 }),
            this.text(0, 180, "⬇"),
            this.arrow(-200, 300, 200, 300),
            this.arrow(-200, 0, -200, 300),
            this.arrow(400, 1100, 400, 0),
            this.arrow(-100, 500, 400, 500),
            this.text(-50, 550, "下の足場へ"),
            this.arrow(-100, 600, -100, 500),
            this.arrow(-20, 800, 400, 800),
            this.arrow(-20, 900, -20, 800),
            this.arrow(60, 1100, 400, 1100),
            this.eventCircle(300, 1000, 80, { spawn: true, rotation: Math.PI / 2 }),
            this.text(350, 900, "⬆"),
            this.arrow(600, 500, 600, -200),
            this.arrow(600, -200, 100, -200),
            this.arrow(800, 800, 600, 500),
            this.arrow(800, 1200, 800, 800),
            this.text(750, 1150, "角度が付いた飛び降り", -Math.PI / 2),
            this.arrow(1050, 800, 801, 800),
            this.arrow(1000, 1100, 900, 800),
            this.arrow(1200, 1000, 1050, 800),
            this.arrow(1400, 900, 1400, 600),
            this.arrow(1400, 600, 1800, 600),
            this.arrow(1500, 550, 1100, 550),
            this.arrow(2600, 900, 1400, 900),
            this.eventCircle(1500, 600, 80, { spawn: true, rotation: 0 }),
            this.text(1350, 590, "➡"),
            this.arrow(1900, 700, 2000, 700),
            this.arrow(2100, 700, 2200, 800),
            this.arrow(2400, 800, 2500, 700),
            this.text(2450, 800, "⬆"),
            this.arrow(2400, 500, 2500, 600),
            this.arrow(2300, 350, 2600, 350),
            this.arrow(2300, 150, 2450, 0),
            this.arrow(2450, 0, 2600, 150),
            this.arrow(2300, -125, 2600, -400),
            this.eventCircle(2500, -550, 80, { spawn: true, gravity: [0, 0.7], rotation: Math.PI / 2 }),
            this.text(2650, -650, "⬆"),
            this.arrow(2700, -450, 2600, -700),
            this.arrow(2700, -700, 2600, -950),
            this.arrow(2700, -950, 2200, -1300),
            this.text(2150, -1240, "⬅"),
            this.eventCircle(2000, -1250, 80, { gravity: [2, 0.01], rotation: Math.PI }),
            this.arrow(2000, -1330, -1080, -1330),
            this.arrow(-920, -1170, 2000, -1170),
            this.arrow(-1085, -1330, -1085, -1170),
            this.arrow(-915, -1170, -915, -1330),
            this.arrow(-980, -970, -915, -1170),
            this.arrow(-1085, -1170, -1030, -1070),
            this.text(500, -1370, "超高速輸送", Math.PI),
            this.arrow(-1550, -1475, -1550, -1250),
            this.text(-1200, -1450, "ここにはなにもないよ", Math.PI),
            this.eventCircle(-1000, -1250, 85, { spawn: true, gravity: [0, 0.3], zoom: 3.5, rotation: 0 }),
            this.text(-1100, -930, "ゴールはどこに？"),
            this.arrow(-1500, -1160, -1500, 1250),
            this.arrow(-500, 1250, -500, -1160),
            this.arrow(-490, -1160, -490, 1250),
            this.arrow(-500, -900, -1500, -900),
            this.arrow(-500, -500, -1500, -500),
            this.arrow(-500, -100, -1500, -100),
            this.arrow(-500, 300, -1500, 300),
            this.arrow(-500, 700, -1500, 700),
            this.arrow(-500, 1100, -1500, 1100),
            this.eventCircle(-700, 900, 50, { goal: true }),
            this.text(-1400, 900, "➡"),
            this.text(-700, 100, "⬇")

            //
        );
    }
}

export class Stage5 extends Stage {
    createStage(): void {
        this.firstPlayerPosition = new Vector(0, 1300);
        this.alivePolygon = this.polygon([-1500, -1500], [1500, -1500], [1500, 1500], [-1500, 1500]);
        this.canvasElements.push(
            this.eventCircle(0, 1300, 80, { spawn: true, gravity: [0, 0.7], zoom: 1.4, rotation: 0 })
            //
        );
        for (let i = 1400; i > 0; i -= 300) {
            this.canvasElements.push(
                this.arrow(-i, i, i, i),
                this.arrow(i, i, i, -i),
                this.arrow(i, -i, -i, -i),
                this.arrow(-i, -i, -i, i)
                //
            );
            if (i > 200) {
                this.canvasElements.push(
                    this.eventCircle(i - 80, i - 80, 80, { rotation: Math.PI / 2 }),
                    this.eventCircle(i - 80, -i + 80, 80, { rotation: Math.PI }),
                    this.eventCircle(-i + 80, -i + 80, 80, { rotation: (Math.PI * 3) / 2 }),
                    this.eventCircle(-i + 80, i - 80, 80, { rotation: 0 })
                    //
                );
            }
        }
        this.canvasElements.push(
            this.text(200, 1350, "➡"),
            this.arrow(300, 1400, 300, 1200),
            this.arrow(600, 1400, 600, 1350),
            this.arrow(600, 1300, 600, 1125),
            this.arrow(900, 1400, 900, 1300),
            this.arrow(900, 1250, 900, 1125),
            this.arrow(1150, -900, 1150, 900),
            this.arrow(1400, 800, 1200, 800),
            this.arrow(1350, 700, 1150, 700),
            this.arrow(1400, 600, 1200, 600),
            this.arrow(1350, 500, 1150, 300),
            this.arrow(1400, 400, 1250, 200),
            this.arrow(1400, 0, 1300, -100),
            this.arrow(1400, -200, 1300, -300),
            this.arrow(1400, -500, 1300, -400),
            this.arrow(1400, -800, 1300, -600),
            this.arrow(1350, -900, 1150, -900),
            this.arrow(900, -1400, 700, -1300),
            this.arrow(700, -1250, 900, -1125),
            this.arrow(700, -1300, 500, -1400),
            this.arrow(500, -1150, 700, -1250),
            this.arrow(500, -1400, 300, -1300),
            this.arrow(300, -1250, 500, -1150),
            this.arrow(300, -1300, 100, -1400),
            this.arrow(100, -1150, 300, -1250),
            this.arrow(100, -1400, -100, -1300),
            this.arrow(-100, -1150, 100, -1150),
            this.arrow(-100, -1300, -300, -1400),
            this.arrow(-300, -1250, -100, -1150),
            this.arrow(-300, -1400, -500, -1300),
            this.arrow(-500, -1150, -300, -1250),
            this.arrow(-500, -1300, -700, -1400),
            this.arrow(-700, -1250, -500, -1150),
            this.arrow(-900, -1150, -700, -1250),
            this.arrow(-1400, -900, -1350, -900),
            this.arrow(-1400, -700, -1300, -700),
            this.arrow(-1400, -500, -1250, -500),
            this.arrow(-1400, -300, -1200, -300),
            this.arrow(-1400, -100, -1150, -100),
            this.arrow(-1390, 100, -1125, 100),
            this.arrow(-1400, 300, -1150, 300),
            this.arrow(-1350, 400, -1125, 400),
            this.arrow(-1400, 500, -1250, 500),
            this.arrow(-1350, 600, -1125, 600),
            this.arrow(-1400, 700, -1300, 700),
            this.arrow(-1350, 800, -1125, 800),
            this.arrow(-1400, 900, -1350, 900),
            this.arrow(-900, 1400, -700, 1300),
            this.arrow(-700, 1125, -900, 1225),
            this.arrow(-500, 1125, -700, 1125),
            this.arrow(-430, 1110, -500, 1400),
            this.arrow(-350, 1400, -420, 1110),
            this.eventCircle(-425, 1360, 20, { gravity: [0, -1.5], rotation: 0 }),
            this.arrow(-200, 1125, -200, 1400),
            this.eventCircle(-425, 1020, 80, { spawn: true, gravity: [0, 2], zoom: 1.6, rotation: 0 }),
            this.arrow(-100, 1025, 0, 1025),
            this.arrow(100, 950, 200, 950),
            this.arrow(300, 950, 400, 950),
            this.arrow(500, 950, 700, 1100),
            this.arrow(500, 1100, 500, 950),
            this.arrow(600, 810, 400, 810),
            this.arrow(1100, 750, 1050, 800),
            this.arrow(1100, 550, 1050, 600),
            this.arrow(1100, 300, 1000, 375),
            this.arrow(1100, 100, 1000, 175),
            this.arrow(1100, 100, 1000, -100),
            this.arrow(1000, -100, 1000, -300),
            this.arrow(1000, -300, 1100, -400),
            this.arrow(1100, -550, 1050, -500),
            this.arrow(1100, -750, 1050, -700),
            this.arrow(800, -1025, 700, -1025),
            this.arrow(600, -950, 500, -950),
            this.arrow(400, -1100, 400, -950),
            this.arrow(200, -1025, 100, -1000),
            this.arrow(0, -950, -100, -962),
            this.arrow(-200, -962, -350, -950),
            this.arrow(-450, -950, -600, -962),
            this.arrow(-700, -1100, -700, -950),
            this.arrow(-1100, -700, -975, -450),
            this.arrow(-975, -450, -1100, 100),
            this.arrow(-1100, 0, -975, 350),
            this.arrow(-975, 350, -1100, 700),
            this.arrow(-700, 1025, -600, 1025),
            this.arrow(-700, 950, -600, 950),
            this.arrow(-700, 875, -600, 875),
            this.arrow(-700, 875, -600, 875),
            this.arrow(-525, 810, -525, 1100),
            this.arrow(-550, 1100, -550, 810),
            this.eventCircle(-400, 720, 80, { spawn: true, gravity: [0, 0.7], zoom: 1.8, rotation: 0 }),
            this.arrow(400, 800, 150, 570),
            this.arrow(0, 800, -200, 600),
            this.arrow(509, -500, 509, 500),
            this.arrow(606, 300, 606, -400),
            this.arrow(703, 300, 703, -400),
            this.arrow(606, -400, 509, -400),
            this.arrow(800, -300, 720, -300),
            this.arrow(-500, -509, 500, -509),
            this.arrow(300, -606, -400, -606),
            this.arrow(300, -703, -400, -703),
            this.arrow(-400, -703, -400, -509),
            this.arrow(-509, 400, -509, -500),
            this.arrow(-509, 500, -509, 450),
            this.arrow(-606, -300, -606, 450),
            this.arrow(-703, -300, -703, 450),
            this.arrow(-606, 450, -509, 450),
            this.eventCircle(-250, 0, 5, { gravity: [0, 0.7], zoom: 2, rotation: Math.PI / 2 }),
            this.eventCircle(0, 0, 80, { gravity: [0, 0.7], goal: true })
            //
        );
    }
}

export const stageClasses: StageClass[] = [Stage0, Stage1, Stage2, Stage3, Stage4, Stage5];
