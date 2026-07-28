import { Canvas } from "../Canvas/Canvas";
import { CanvasElement2D, Line, Point, Polygon } from "../Canvas/CanvasElement";
import { mod, nearestMod } from "../Utilities/Common";
import { inputManager } from "../Utilities/Interaction/InputManager";
import { LoopManager } from "../Utilities/Loop/LoopManager";
import { MyEventListener } from "../Utilities/MyEventListener";
import { Vector } from "../Vector/Vector";
import { Arrow, EventCircle, Player } from "./Arrow";
import { Stage, Stage5, StageClass } from "./Stage";

export class Game extends MyEventListener {
    private readonly stage: Stage;
    loop: LoopManager = new LoopManager();
    private elements: CanvasElement2D[] = [];
    private readonly canvas: Canvas = new Canvas();
    private readonly centerPoint: Point = new Point(new Vector(0, 0));
    private readonly centerArrow: Arrow = new Arrow(new Vector(0, 0), new Vector(1, 0));
    private player: Player;

    private playerIsGrounding: boolean = false;
    private respawnCoordinate = new Vector(0, 0);

    private gravity: Vector<2> = new Vector(0, 0.7);
    private airResistance: number = 0.05;
    private inputVector: Vector<2> = new Vector(0, 0);
    private jump: number = 30;
    private speed: number = 0.6;
    private dash: number = 1.8;
    protected alivePolygon: Polygon;

    private rotationGoal: number = 0;
    private zoomGoal: number = 1;
    private hasFinished: boolean = false;
    private endingTime: number | null = null;

    // debug: CanvasElement2D[] = [];
    constructor(stage: StageClass) {
        super();
        this.stage = new stage();
        this.elements = this.stage.g$canvasElements;
        this.player = new Player(this.stage.g$firstPlayerPosition);
        this.respawnCoordinate = this.player.g$coordinate.g$copy;

        //Playerの生存範囲を定める多角形
        this.alivePolygon = this.stage.g$alivePolygon;
        this.alivePolygon.s$color = "#880000";
        this.alivePolygon.s$width = 2;
        this.elements.unshift(this.alivePolygon);

        this.canvas.registeredElements = this.elements;
        this.elements.push(this.centerPoint, this.centerArrow, this.player);
        this.canvas.s$size = [1400, 900];
        this.centerPoint.s$color = "#00000000";
        this.centerArrow.s$color = "#00000000";
        this.closeUpPlayer(true);

        this.loop.addHandler("loop", this.loopHandler.bind(this));
        this.loop.addHandler("latestFrameLoop", () => this.canvas.draw());
        this.loop.s$loopFrequency = 1000 / 60;
        this.loop.s$onTime = false;

        this.canvas.setZoom(2.5);

        // const spawn = this.elements.filter((element) => element instanceof EventCircle)[3];
        // this.respawnCoordinate = spawn.g$coordinate.sub(this.centerPoint.g$coordinate);
        // this.player.move(new Vector(10000, 0));
    }

    get g$element(): HTMLElement {
        return this.canvas.g$element;
    }

    get g$hasFinished(): boolean {
        return this.hasFinished;
    }

    private loopHandler() {
        this.proceedPlayerDeath();
        this.elements.forEach((element) => {
            if (element == this.centerPoint || element == this.centerArrow || element == this.alivePolygon || element instanceof EventCircle) return;
            element.s$color = "#222222";
        });
        this.touchWithEventCircle();

        //プレイヤーを中心に配置する
        this.closeUpPlayer();

        //回転
        const rotationDif = nearestMod(this.rotationGoal - this.centerArrow.g$vec.g$angle2d, Math.PI * 2);
        if (rotationDif != 0) {
            if (Math.abs(rotationDif) > 0.01) this.rotate(rotationDif * 0.1);
            else this.rotate(rotationDif);
        }

        this.checkInput();
        this.proceedPlayerMove();

        //ズーム
        const zoomDif = this.zoomGoal - this.canvas.g$magnification;
        if (zoomDif != 0) {
            if (Math.abs(zoomDif) > 0.001) this.canvas.setZoom(this.canvas.g$magnification + zoomDif * 0.05);
            else this.canvas.setZoom(this.zoomGoal);
        }
        // this.canvas.draw();

        // this.canvas.registeredElements = this.elements;
        // this.elements.push(...this.debug);
        // this.elements = this.elements.filter((element) => !this.debug.includes(element));
        // this.debug = [];

        if (this.endingTime != null) {
            const dif = this.loop.g$elapsedTime - this.endingTime;
            this.rotationGoal = Math.PI + (dif / 3000) ** 1.2;
            this.zoomGoal = 2 - dif / 6000;
            if (dif >= 10500) {
                if (!this.hasFinished) {
                    this.executeEvent("gameEnd");
                    this.hasFinished = true;
                }
            }
        }
    }

    private checkInput() {
        const moveInputNames = ["ArrowLeft", "ArrowRight", "KeyA", "KeyD", "stick:-0", "stick:+0"];
        const jumpInputNames = ["ArrowUp", "KeyW", "Space", "button:1"];
        const dashInputNames = ["Shift", "ShiftLeft", "ShiftRight", "button:0"];
        const inputNames = [...moveInputNames, ...jumpInputNames];
        const input = inputManager.g$inputs.find((input) => input.getLatest(inputNames));
        this.inputVector = new Vector(0, 0);
        if (!input) return;

        const moveInput = input.getLatest(moveInputNames);
        const dashInput = input.getLatest(dashInputNames);
        if (moveInput) {
            if (["ArrowRight", "KeyD", "stick:+0"].includes(moveInput.name)) {
                this.inputVector = this.inputVector.add(new Vector(dashInput ? this.speed * this.dash : this.speed, 0));
            } else {
                this.inputVector = this.inputVector.add(new Vector(-(dashInput ? this.speed * this.dash : this.speed), 0));
            }
        }
        const jumpInput = input.getLatest(jumpInputNames);
        if (jumpInput && this.playerIsGrounding) this.inputVector = this.inputVector.add(new Vector(0, -this.jump));
    }

    private proceedPlayerMove() {
        this.player.velocity = this.player.velocity.add(this.gravity.add(this.inputVector));

        let subVec = new Vector(0, 0);
        let flag = true;
        let count = 0;

        const p = this.player.g$coordinate;
        const v = this.player.velocity;

        const addNormalForce = (crossLine: Line) => {
            const vLine = new Line(p, p.add(v).sub(subVec));
            const intersection = crossLine.getIntersection(vLine);
            if (!intersection) return false;
            if (crossLine.getSide(vLine.g$end) != "right") return false;

            const overflow = vLine.g$end.sub(intersection);
            if (overflow.g$size <= 0.15) return false;

            const normal = crossLine.g$vec.g$normal2d!.g$unit!;
            const normalForce = normal.setSize(overflow.dot(normal));
            subVec = subVec.add(normalForce);

            crossLine.s$color = "#dd0000";
            flag = true;
            return true;
        };
        const isNear = (element: CanvasElement2D) => {
            if (element instanceof Arrow) {
                if (element.getDistance(p) < v.g$size) return true;
            }
            if (element instanceof Polygon) {
                return element.g$lines.some((line) => {
                    if (line.getDistance(p) < v.g$size) return true;
                });
            }
            return false;
        };

        const checkElements = this.elements.filter((element) => {
            if (element == this.centerArrow) return false;
            return isNear(element);
        });

        while (flag && count < 10) {
            flag = false;
            checkElements.forEach((element) => {
                if (element instanceof Arrow) addNormalForce(element);
                if (element instanceof Polygon && element.g$lines.some((line) => addNormalForce(line))) element.s$color = "#dd0000";
            });
            count++;
        }

        // if (count > 5) console.log(count - 1);

        // const normalArrow = new Arrow(this.player.g$coordinate.add(this.player.velocity), this.player.g$coordinate.add(this.player.velocity).sub(subVec));
        // normalArrow.s$color = "#00dd00";
        // normalArrow.mul(20);
        // this.debug.push(normalArrow);

        this.player.velocity = v.sub(subVec).mul(1 - this.airResistance);
        const normalVelocity = Math.abs(this.player.velocity.dot(subVec.g$unit || new Vector(0, 0)));
        this.playerIsGrounding = false;
        const angle = mod(subVec.g$angle2d, Math.PI * 2);
        if (Math.abs(angle - Math.PI / 2) <= Math.PI / 3 && normalVelocity < 1) this.playerIsGrounding = true;

        this.player.move(this.player.velocity);

        // const vArrow = new Arrow(this.player.g$coordinate, this.player.g$coordinate.add(this.player.velocity));
        // vArrow.s$color = "#0000dd";
        // vArrow.mul(20);
        // this.debug.push(vArrow);

        this.player.relativeX = this.player.g$coordinate.get(0) - this.centerPoint.g$coordinate.get(0);
    }

    private closeUpPlayer(immediately: boolean = false) {
        const moveVec = this.canvas.g$center.sub(this.player.g$coordinate).mul(immediately ? 1 : 0.2);
        this.elements.forEach((element) => element.move(moveVec));
    }

    private rotate(radian: number) {
        this.elements.forEach((element) => element.rot(radian, this.player.g$coordinate));
        this.respawnCoordinate = this.respawnCoordinate.rot2d(radian);
    }

    private proceedPlayerDeath() {
        if (!this.alivePolygon.isInside(this.player)) {
            this.canvas.registeredElements = this.canvas.registeredElements.filter((element) => !(element instanceof Player));
            this.elements = this.elements.filter((element) => !(element instanceof Player));
            this.player = new Player(this.respawnCoordinate.add(this.centerPoint.g$coordinate));
            this.canvas.registeredElements.push(this.player);
            this.elements.push(this.player);
            this.canvas.setZoom(2.5);
            this.closeUpPlayer(true);
        }
    }

    private touchWithEventCircle() {
        let trueTouchFlag = false;
        this.elements
            .values()
            .filter((element) => element instanceof EventCircle)
            .filter((element) => element.isInside(this.player))
            .forEach((element) => {
                if (element.rotation != null) {
                    if (this.rotationGoal != element.rotation) trueTouchFlag = true;
                    this.rotationGoal = element.rotation;
                }
                if (element.spawn) {
                    if (this.respawnCoordinate.sub(element.g$coordinate.sub(this.centerPoint.g$coordinate)).g$size > 0.1) {
                        trueTouchFlag = true;
                        element.s$color = "#000000";
                    }
                    this.respawnCoordinate = element.g$coordinate.sub(this.centerPoint.g$coordinate);
                    element.s$color = "#0000dd";
                }
                if (element.gravity) {
                    if (!element.gravity.sub(this.gravity).g$isZero) trueTouchFlag = true;
                    this.gravity = element.gravity;
                }

                if (element.goal) {
                    element.s$color = "#dddd00";
                    if (this.stage instanceof Stage5) {
                        if (this.endingTime == null) {
                            this.endingTime = this.loop.g$elapsedTime;
                            trueTouchFlag = true;
                        }
                    } else if (!this.hasFinished) {
                        this.hasFinished = true;
                        this.executeEvent("goal");
                    }
                }
                if (element.zoom != null) {
                    if (element.zoom != this.zoomGoal) trueTouchFlag = true;
                    this.zoomGoal = element.zoom;
                }

                if (trueTouchFlag) this.executeEvent("eventCircle");
            });
    }
}
